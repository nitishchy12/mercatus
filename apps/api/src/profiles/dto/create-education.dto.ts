import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString, Length } from "class-validator";
export class CreateEducationDto {
  @IsString() @Length(1, 200) institution!: string;
  @IsString() @Length(1, 200) degree!: string;
  @IsOptional() @IsString() @Length(1, 200) fieldOfStudy?: string;
  @Type(() => Date) @IsDate() startDate!: Date;
  @IsOptional() @Type(() => Date) @IsDate() endDate?: Date;
}
