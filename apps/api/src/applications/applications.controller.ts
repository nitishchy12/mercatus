import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { UserRole } from "@mercatus/database";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtUser } from "../auth/auth.types";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { ApplicationsService } from "./applications.service";
import { CreateApplicationDto } from "./dto/create-application.dto";
import { UpdateApplicationStatusDto } from "./dto/update-application-status.dto";
@Controller()
export class ApplicationsController {
  constructor(private readonly service: ApplicationsService) {}
  @Post("applications") @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.WORKER) create(@CurrentUser() user: JwtUser, @Body() dto: CreateApplicationDto) { return this.service.create(user.sub, dto); }
  @Get("applications/mine") @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.WORKER) mine(@CurrentUser() user: JwtUser) { return this.service.mine(user.sub); }
  @Get("jobs/:id/applications") @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.RECRUITER) forJob(@CurrentUser() user: JwtUser, @Param("id") id: string) { return this.service.forJob(user.sub, id); }
  @Patch("applications/:id/status") @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.RECRUITER) status(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: UpdateApplicationStatusDto) { return this.service.updateStatus(user.sub, id, dto); }
}
