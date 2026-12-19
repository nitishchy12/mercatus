import { EmploymentType } from "@mercatus/database";
import { Transform, Type } from "class-transformer";
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, Length, Min } from "class-validator";
export class CreateJobDto {
  @IsString() @Length(3, 200) title!: string;
  @IsString() @Length(20, 10000) description!: string;
  @IsString() @Length(2, 120) category!: string;
  @IsArray() @IsString({ each: true }) skills!: string[];
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) salaryMin?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) salaryMax?: number;
  @IsEnum(EmploymentType) employmentType!: EmploymentType;
  @Transform(({ value }) => value === true || value === "true") @IsBoolean() isRemote!: boolean;
  @IsOptional() @IsString() @Length(1, 160) location?: string;
}
