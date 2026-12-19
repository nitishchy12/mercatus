import { Type } from "class-transformer";
import { IsBoolean, IsDate, IsOptional, IsString, Length } from "class-validator";
export class CreateExperienceDto {
  @IsString() @Length(1, 200) company!: string;
  @IsString() @Length(1, 200) title!: string;
  @IsOptional() @IsString() @Length(1, 5000) description?: string;
  @Type(() => Date) @IsDate() startDate!: Date;
  @IsOptional() @Type(() => Date) @IsDate() endDate?: Date;
  @IsOptional() @IsBoolean() isCurrent?: boolean;
}
