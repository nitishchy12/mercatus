// Enums are hand-kept in sync with packages/database/prisma/schema.prisma.
// They are duplicated here (rather than imported from @prisma/client) so the
// web app never needs the Prisma client in its dependency tree.

export enum UserRole {
  WORKER = "WORKER",
  RECRUITER = "RECRUITER",
  ADMIN = "ADMIN",
}

export enum Availability {
  FULL_TIME = "FULL_TIME",
  PART_TIME = "PART_TIME",
  CONTRACT = "CONTRACT",
}

export enum EmploymentType {
  FULL_TIME = "FULL_TIME",
  PART_TIME = "PART_TIME",
  CONTRACT = "CONTRACT",
  HOURLY = "HOURLY",
}

export enum JobStatus {
  DRAFT = "DRAFT",
  OPEN = "OPEN",
  CLOSED = "CLOSED",
}

export enum ApplicationStatus {
  APPLIED = "APPLIED",
  UNDER_REVIEW = "UNDER_REVIEW",
  INTERVIEW = "INTERVIEW",
  OFFER = "OFFER",
  REJECTED = "REJECTED",
  WITHDRAWN = "WITHDRAWN",
  HIRED = "HIRED",
}

export interface UserDto {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileDto {
  id: string;
  userId: string;
  fullName: string;
  headline: string | null;
  bio: string | null;
  skills: string[];
  location: string | null;
  availability: Availability | null;
  expectedHourlyRate: string | null;
  expectedSalary: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  resumeUrl: string | null;
}

export interface JobDto {
  id: string;
  recruiterId: string;
  title: string;
  description: string;
  category: string;
  skills: string[];
  salaryMin: string | null;
  salaryMax: string | null;
  currency: string;
  employmentType: EmploymentType;
  isRemote: boolean;
  location: string | null;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationDto {
  id: string;
  jobId: string;
  workerId: string;
  status: ApplicationStatus;
  coverNote: string | null;
  appliedAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
