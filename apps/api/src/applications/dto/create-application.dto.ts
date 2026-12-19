import { IsOptional, IsString, Length } from "class-validator";
export class CreateApplicationDto { @IsString() @Length(1, 100) jobId!: string; @IsOptional() @IsString() @Length(1, 5000) coverNote?: string; }
