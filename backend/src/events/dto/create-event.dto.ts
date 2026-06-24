import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsDateString,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsDateString()
  dateTime: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsDateString()
  registrationDeadline: string;

  @IsString()
  @IsNotEmpty()
  handler: string;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  capacity: number;
}
