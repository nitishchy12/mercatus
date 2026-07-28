import * as bcrypt from "bcrypt";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Request } from "express";
import { Strategy } from "passport-jwt";
import { AuthRepository } from "../auth.repository";
import { JwtUser } from "../auth.types";

function extractRefreshToken(request: Request): string | null {
  const cookie = request.headers.cookie;
  if (!cookie) {
    return null;
  }
  const value = cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith("refresh_token="));
  return value ? decodeURIComponent(value.slice("refresh_token=".length)) : null;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, "jwt-refresh") {
  constructor(config: ConfigService, private readonly authRepository: AuthRepository) {
    super({
      jwtFromRequest: extractRefreshToken,
      ignoreExpiration: false,
      passReqToCallback: true,
      secretOrKey: config.getOrThrow<string>("jwt.refreshSecret"),
    });
  }

  async validate(request: Request, payload: JwtUser): Promise<JwtUser> {
    const token = extractRefreshToken(request);
    if (!token || !payload.refreshTokenId) {
      throw new UnauthorizedException();
    }
    const refreshToken = await this.authRepository.findUsableRefreshToken(payload.refreshTokenId, payload.sub);
    if (!refreshToken || !(await bcrypt.compare(token, refreshToken.tokenHash))) {
      throw new UnauthorizedException();
    }
    const user = await this.authRepository.findActiveUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { sub: user.id, email: user.email, role: user.role, refreshTokenId: refreshToken.id };
  }
}
