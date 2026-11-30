import { Type } from "class-transformer";
import { IsDate, IsInt, Min } from "class-validator";

export class CreateBookingDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  spaceId!: number;

  @Type(() => Date)
  @IsDate()
  startAt!: Date;

  @Type(() => Date)
  @IsDate()
  endAt!: Date;
}
