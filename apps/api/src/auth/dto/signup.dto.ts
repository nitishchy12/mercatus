import { UserRole } from "@mercatus/database";
import { Transform } from "class-transformer";
import { IsEmail, IsEnum, IsIn, IsString, Length, Matches } from "class-validator";

export class SignupDto {
  @Transform(({ value }) => typeof value === "string" ? value.trim().toLowerCase() : value)
  @IsEmail()
  email!: string;

  @IsString()
  @Length(12, 128)
  @Matches(/[a-z]/, { message: "password must contain a lowercase letter" })
  @Matches(/[A-Z]/, { message: "password must contain an uppercase letter" })
  @Matches(/\d/, { message: "password must contain a number" })
  password!: string;

  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsString()
  @Length(2, 100)
  fullName!: string;

  @IsEnum(UserRole)
  @IsIn(["WORKER", "RECRUITER"])
  role!: Extract<UserRole, "WORKER" | "RECRUITER">;
}
