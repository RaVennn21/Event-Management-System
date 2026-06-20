import { IsOptional, IsDate, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class GetAvailableEventsRequestDto {
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date;

  @IsOptional()
  @IsString()
  location?: string;
}
