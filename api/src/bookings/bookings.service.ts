import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private parseBookingDateTime(timeValue: string, dateValue?: string): Date {
    const trimmedTime = timeValue.trim();
    const isTimeOnly = /^\d{2}:\d{2}(:\d{2})?$/.test(trimmedTime);

    let parsed: Date;
    if (isTimeOnly) {
      if (!dateValue) {
        throw new BadRequestException(
          'A date (YYYY-MM-DD) is required when providing HH:mm time values.',
        );
      }
      const normalizedTime =
        trimmedTime.length === 5 ? `${trimmedTime}:00` : trimmedTime;
      parsed = new Date(`${dateValue.trim()}T${normalizedTime}`);
    } else {
      parsed = new Date(trimmedTime);
    }

    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(`Invalid date/time value: ${timeValue}`);
    }

    return parsed;
  }

  async findAllSpaces() {
    return this.prisma.space.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const startTime = this.parseBookingDateTime(dto.startTime, dto.date);
    const endTime = this.parseBookingDateTime(dto.endTime, dto.date);

    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time.');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${dto.spaceId} not found`);
    }

    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: { not: BookingStatus.CANCELLED },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        `Space "${space.name}" is already booked during the requested time slot.`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        startTime,
        endTime,
        purpose: dto.purpose,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findAll(status?: BookingStatus) {
    return this.prisma.booking.findMany({
      where: status ? { status } : undefined,
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { startTime: 'desc' },
    });
  }

  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: { startTime: 'desc' },
    });
  }

  async updateStatus(
    id: number,
    dto: UpdateBookingStatusDto,
    currentUser: { id: number; role: Role },
  ) {
    const existing = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    const isLibrarian = currentUser.role === Role.LIBRARIAN;
    const isOwner = existing.userId === currentUser.id;

    if (!isLibrarian) {
      if (!isOwner || dto.status !== BookingStatus.CANCELLED) {
        throw new ForbiddenException(
          'Only librarians can change booking status, or patrons may cancel their own booking.',
        );
      }
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: dto.status },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}
