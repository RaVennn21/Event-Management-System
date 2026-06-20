import { IsString, IsNotEmpty, IsDate, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEventRequestDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @Type(() => Date)
  @IsDate()
  startDate: Date;

  @Type(() => Date)
  @IsDate()
  endDate: Date;

  @IsString()
  @IsNotEmpty()
  location: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  maximumCapacity: number;
}
