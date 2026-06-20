import { IsString, IsNotEmpty, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookingRequestDto {
  @IsString()
  @IsNotEmpty()
  eventId: string;

  @IsString()
  @IsNotEmpty()
  ticketCategoryId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;
}
