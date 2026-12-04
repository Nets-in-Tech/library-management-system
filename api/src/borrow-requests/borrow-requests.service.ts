import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_LOAN_DAYS = 14;
const DEFAULT_FINE_RATE_PER_DAY = 1.0;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const rawIds =
      dto.bookIds && dto.bookIds.length > 0
        ? dto.bookIds
        : dto.bookId !== undefined
          ? [dto.bookId]
          : [];

    const uniqueBookIds = Array.from(new Set(rawIds));

    if (uniqueBookIds.length === 0) {
      throw new BadRequestException(
        'Provide either bookId or a non-empty bookIds array.',
      );
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueBookIds } },
    });

    if (books.length !== uniqueBookIds.length) {
      const foundIds = new Set(books.map((b) => b.id));
      const missingIds = uniqueBookIds.filter((id) => !foundIds.has(id));
      throw new NotFoundException(
        `Books not found for IDs: ${missingIds.join(', ')}`,
      );
    }

    const activeExisting = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: uniqueBookIds },
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED] },
      },
      include: { book: true },
    });

    if (activeExisting.length > 0) {
      const titles = activeExisting.map((r) => `"${r.book.title}"`).join(', ');
      throw new ConflictException(
        `You already have an active borrow request for: ${titles}`,
      );
    }

    const created = await this.prisma.$transaction(
      uniqueBookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            notes: dto.notes,
            status: BorrowStatus.PENDING,
          },
          include: {
            book: { include: { genre: true } },
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        }),
      ),
    );

    if (dto.bookIds && dto.bookIds.length > 0) {
      return { count: created.length, requests: created };
    }

    return created[0];
  }

  async findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      include: {
        book: { include: { genre: true } },
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: { include: { genre: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestStatusDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest with ID ${id} not found`);
    }

    const updateData: {
      status: BorrowStatus;
      dueDate?: Date;
      returnedAt?: Date;
      fineAmount?: number;
      notes?: string;
    } = {
      status: dto.status,
    };

    if (dto.notes !== undefined) {
      updateData.notes = dto.notes;
    }

    if (dto.status === BorrowStatus.APPROVED) {
      updateData.dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : existing.dueDate ??
          new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);
    }

    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      const effectiveDueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : existing.dueDate;
      const rate = dto.ratePerDay ?? DEFAULT_FINE_RATE_PER_DAY;

      updateData.returnedAt = returnDate;
      updateData.fineAmount = effectiveDueDate
        ? calculateFine(effectiveDueDate, returnDate, rate)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
        book: { include: { genre: true } },
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}
