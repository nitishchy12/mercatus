import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { AuthResponse, JwtUser } from "./auth.types";
import { CurrentUser } from "./decorators/current-user.decorator";
import { LoginDto } from "./dto/login.dto";
import { SignupDto } from "./dto/signup.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { JwtRefreshAuthGuard } from "./guards/jwt-refresh-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService, private readonly config: ConfigService) {}

  @Post("signup")
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async signup(@Body() dto: SignupDto, @Res({ passthrough: true }) response: Response): Promise<AuthResponse> {
    const session = await this.authService.signup(dto);
    this.setRefreshCookie(response, session.refreshToken, session.refreshExpiresAt);
    return session.response;
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response): Promise<AuthResponse> {
    const session = await this.authService.login(dto);
    this.setRefreshCookie(response, session.refreshToken, session.refreshExpiresAt);
    return session.response;
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshAuthGuard)
  async refresh(@CurrentUser() user: JwtUser, @Res({ passthrough: true }) response: Response): Promise<AuthResponse> {
    const session = await this.authService.refresh(user);
    this.setRefreshCookie(response, session.refreshToken, session.refreshExpiresAt);
    return session.response;
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtRefreshAuthGuard)
  async logout(@CurrentUser() user: JwtUser, @Req() _request: Request, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.authService.logout(user);
    response.clearCookie("refresh_token", this.cookieOptions());
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: JwtUser) {
    return this.authService.me(user.sub);
  }

  private setRefreshCookie(response: Response, refreshToken: string, expires: Date): void {
    response.cookie("refresh_token", refreshToken, { ...this.cookieOptions(), expires });
  }

  private cookieOptions() {
    return {
      httpOnly: true,
      secure: this.config.get<string>("nodeEnv") === "production",
      sameSite: "lax" as const,
      path: "/auth",
    };
  }
}
