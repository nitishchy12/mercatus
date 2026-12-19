import { ApplicationStatus } from "@mercatus/database";
import { IsEnum } from "class-validator";
export class UpdateApplicationStatusDto { @IsEnum(ApplicationStatus) status!: ApplicationStatus; }
