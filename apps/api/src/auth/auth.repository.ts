import { Injectable } from "@nestjs/common";
import { Prisma, UserRole } from "@mercatus/database";
import { PrismaService } from "../common/prisma/prisma.service";

const authUserSelect = {
  id: true,
  email: true,
  role: true,
  isActive: true,
  deletedAt: true,
  passwordHash: true,
  profile: {
    select: {
      fullName: true,
    },
  },
} satisfies Prisma.UserSelect;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email }, select: authUserSelect });
  }

  findActiveUserById(id: string) {
    return this.prisma.user.findFirst({
      where: { id, isActive: true, deletedAt: null },
      select: authUserSelect,
    });
  }

  createUserWithProfile(input: {
    email: string;
    passwordHash: string;
    fullName: string;
    role: Extract<UserRole, "WORKER" | "RECRUITER">;
  }) {
    return this.prisma.$transaction((transaction) =>
      transaction.user.create({
        data: {
          email: input.email,
          passwordHash: input.passwordHash,
          role: input.role,
          profile: {
            create: {
              fullName: input.fullName,
              skills: [],
            },
          },
        },
        select: authUserSelect,
      }),
    );
  }

  createRefreshToken(input: { userId: string; tokenHash: string; expiresAt: Date }) {
    return this.prisma.refreshToken.create({ data: input });
  }

  updateRefreshTokenHash(id: string, tokenHash: string) {
    return this.prisma.refreshToken.update({ where: { id }, data: { tokenHash } });
  }

  findUsableRefreshToken(id: string, userId: string) {
    return this.prisma.refreshToken.findFirst({
      where: { id, userId, revokedAt: null, expiresAt: { gt: new Date() } },
    });
  }

  revokeRefreshToken(id: string, userId: string) {
    return this.prisma.refreshToken.updateMany({
      where: { id, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
