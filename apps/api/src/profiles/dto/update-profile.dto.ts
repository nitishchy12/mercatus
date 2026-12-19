import { Availability } from "@mercatus/database";
import { Transform, Type } from "class-transformer";
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, IsUrl, Length } from "class-validator";

export class UpdateProfileDto {
  @IsOptional() @IsString() @Length(2, 100) fullName?: string;
  @IsOptional() @IsString() @Length(1, 160) headline?: string;
  @IsOptional() @IsString() @Length(1, 5000) bio?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) skills?: string[];
  @IsOptional() @IsString() @Length(1, 160) location?: string;
  @IsOptional() @IsEnum(Availability) availability?: Availability;
  @IsOptional() @Type(() => Number) @IsNumber() expectedHourlyRate?: number;
  @IsOptional() @IsUrl() linkedinUrl?: string;
  @IsOptional() @IsUrl() githubUrl?: string;
}
