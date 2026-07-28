import { UserRole } from "@mercatus/database";

export interface JwtUser {
  sub: string;
  email: string;
  role: UserRole;
  refreshTokenId?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}
