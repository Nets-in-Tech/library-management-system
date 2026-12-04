import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBorrowRequestDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  bookId?: number;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @Type(() => Number)
  @IsInt({ each: true })
  bookIds?: number[];

  @IsOptional()
  @IsString()
  notes?: string;
}
