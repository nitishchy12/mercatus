import { Injectable } from "@nestjs/common";
import { ApplicationStatus } from "@mercatus/database";
import { PrismaService } from "../common/prisma/prisma.service";
@Injectable()
export class ApplicationsRepository {
  constructor(private readonly prisma: PrismaService) {}
  create(workerId: string, jobId: string, coverNote?: string) { return this.prisma.application.create({ data: { workerId, jobId, coverNote }, include: { job: true } }); }
  mine(workerId: string) { return this.prisma.application.findMany({ where: { workerId }, include: { job: { include: { recruiter: { select: { profile: { select: { fullName: true } } } } } } }, orderBy: { appliedAt: "desc" } }); }
  forJob(jobId: string) { return this.prisma.application.findMany({ where: { jobId }, include: { worker: { select: { id: true, email: true, profile: { select: { fullName: true, headline: true, skills: true, location: true } } } } }, orderBy: { appliedAt: "desc" } }); }
  updateStatus(id: string, status: ApplicationStatus) { return this.prisma.application.update({ where: { id }, data: { status } }); }
  findForOwnedJob(id: string, recruiterId: string) { return this.prisma.application.findFirst({ where: { id, job: { recruiterId } } }); }
  countMine(workerId: string) { return this.prisma.application.count({ where: { workerId } }); }
}
