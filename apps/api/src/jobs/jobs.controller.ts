import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { UserRole } from "@mercatus/database";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtUser } from "../auth/auth.types";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { CreateJobDto } from "./dto/create-job.dto";
import { JobsQueryDto } from "./dto/jobs-query.dto";
import { JobsService } from "./jobs.service";
@Controller("jobs")
export class JobsController {
  constructor(private readonly service: JobsService) {}
  @Post() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.RECRUITER) create(@CurrentUser() user: JwtUser, @Body() dto: CreateJobDto) { return this.service.create(user.sub, dto); }
  @Get("mine") @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.RECRUITER) mine(@CurrentUser() user: JwtUser) { return this.service.mine(user.sub); }
  @Get() list(@Query() query: JobsQueryDto) { return this.service.list(query); }
  @Get(":id") one(@Param("id") id: string) { return this.service.one(id); }
}
