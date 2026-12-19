import { Injectable } from "@nestjs/common";
import { PrismaService } from "../common/prisma/prisma.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { CreateEducationDto } from "./dto/create-education.dto";
import { CreateExperienceDto } from "./dto/create-experience.dto";
@Injectable()
export class ProfilesRepository {
  constructor(private readonly prisma: PrismaService) {}
  getByUserId(userId: string) { return this.prisma.profile.findUnique({ where: { userId }, include: { educations: { orderBy: { startDate: "desc" } }, experiences: { orderBy: { startDate: "desc" } } } }); }
  update(userId: string, data: UpdateProfileDto) { return this.prisma.profile.update({ where: { userId }, data, include: { educations: true, experiences: true } }); }
  addEducation(userId: string, data: CreateEducationDto) { return this.prisma.education.create({ data: { ...data, profile: { connect: { userId } } } }); }
  addExperience(userId: string, data: CreateExperienceDto) { return this.prisma.experience.create({ data: { ...data, profile: { connect: { userId } } } }); }
  deleteEducation(userId: string, id: string) { return this.prisma.education.deleteMany({ where: { id, profile: { userId } } }); }
  deleteExperience(userId: string, id: string) { return this.prisma.experience.deleteMany({ where: { id, profile: { userId } } }); }
}
