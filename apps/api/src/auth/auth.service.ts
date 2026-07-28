import * as bcrypt from "bcrypt";
import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Prisma, UserRole } from "@mercatus/database";
import { AuthRepository } from "./auth.repository";
import { AuthResponse, AuthUser, JwtUser } from "./auth.types";
import { LoginDto } from "./dto/login.dto";
import { SignupDto } from "./dto/signup.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async signup(dto: SignupDto): Promise<{ response: AuthResponse; refreshToken: string; refreshExpiresAt: Date }> {
    if (dto.role !== UserRole.WORKER && dto.role !== UserRole.RECRUITER) {
      throw new BadRequestException("Public signup is limited to worker and recruiter accounts");
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.authRepository.createUserWithProfile({ ...dto, passwordHash });
      return this.issueSession(this.toAuthUser(user));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("An account with this email already exists");
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<{ response: AuthResponse; refreshToken: string; refreshExpiresAt: Date }> {
    const user = await this.authRepository.findUserByEmail(dto.email);
    if (!user || user.deletedAt || !user.isActive || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    return this.issueSession(this.toAuthUser(user));
  }

  async refresh(user: JwtUser): Promise<{ response: AuthResponse; refreshToken: string; refreshExpiresAt: Date }> {
    if (!user.refreshTokenId) {
      throw new UnauthorizedException();
    }
    const revoked = await this.authRepository.revokeRefreshToken(user.refreshTokenId, user.sub);
    if (revoked.count !== 1) {
      throw new UnauthorizedException();
    }
    const freshUser = await this.authRepository.findActiveUserById(user.sub);
    if (!freshUser) {
      throw new UnauthorizedException();
    }
    return this.issueSession(this.toAuthUser(freshUser));
  }

  async logout(user: JwtUser): Promise<void> {
    if (user.refreshTokenId) {
      await this.authRepository.revokeRefreshToken(user.refreshTokenId, user.sub);
    }
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.authRepository.findActiveUserById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.toAuthUser(user);
  }

  private async issueSession(user: AuthUser): Promise<{ response: AuthResponse; refreshToken: string; refreshExpiresAt: Date }> {
    const refreshExpiresAt = this.getRefreshExpiry();
    const refreshRecord = await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash: "pending",
      expiresAt: refreshExpiresAt,
    });
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, role: user.role },
      {
        secret: this.config.getOrThrow<string>("jwt.accessSecret"),
        expiresIn: this.config.getOrThrow<string>("jwt.accessExpiresIn"),
      },
    );
    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, role: user.role, refreshTokenId: refreshRecord.id },
      {
        secret: this.config.getOrThrow<string>("jwt.refreshSecret"),
        expiresIn: this.config.getOrThrow<string>("jwt.refreshExpiresIn"),
      },
    );
    await this.authRepository.updateRefreshTokenHash(refreshRecord.id, await bcrypt.hash(refreshToken, 12));
    return { response: { accessToken, user }, refreshToken, refreshExpiresAt };
  }

  private getRefreshExpiry(): Date {
    const value = this.config.getOrThrow<string>("jwt.refreshExpiresIn");
    const match = /^(\d+)([smhdw])$/.exec(value);
    if (!match) {
      throw new Error("JWT_REFRESH_EXPIRES_IN must use a numeric s, m, h, d, or w duration");
    }
    const amount = Number(match[1]);
    const unitMilliseconds: Record<string, number> = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000 };
    return new Date(Date.now() + amount * unitMilliseconds[match[2]]);
  }

  private toAuthUser(user: {
    id: string;
    email: string;
    role: UserRole;
    profile: { fullName: string } | null;
  }): AuthUser {
    if (!user.profile) {
      throw new UnauthorizedException();
    }
    return { id: user.id, email: user.email, role: user.role, fullName: user.profile.fullName };
  }
}
