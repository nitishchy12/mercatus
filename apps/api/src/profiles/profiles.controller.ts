import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { JwtUser } from "../auth/auth.types";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateEducationDto } from "./dto/create-education.dto";
import { CreateExperienceDto } from "./dto/create-experience.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { ProfilesService } from "./profiles.service";
@Controller("profiles") @UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly service: ProfilesService) {}
  @Get("me") me(@CurrentUser() user: JwtUser) { return this.service.me(user.sub); }
  @Patch("me") update(@CurrentUser() user: JwtUser, @Body() dto: UpdateProfileDto) { return this.service.update(user.sub, dto); }
  @Post("me/education") education(@CurrentUser() user: JwtUser, @Body() dto: CreateEducationDto) { return this.service.addEducation(user.sub, dto); }
  @Post("me/experience") experience(@CurrentUser() user: JwtUser, @Body() dto: CreateExperienceDto) { return this.service.addExperience(user.sub, dto); }
  @Delete("me/education/:id") @HttpCode(HttpStatus.NO_CONTENT) async deleteEducation(@CurrentUser() user: JwtUser, @Param("id") id: string) { await this.service.deleteEducation(user.sub, id); }
  @Delete("me/experience/:id") @HttpCode(HttpStatus.NO_CONTENT) async deleteExperience(@CurrentUser() user: JwtUser, @Param("id") id: string) { await this.service.deleteExperience(user.sub, id); }
}
