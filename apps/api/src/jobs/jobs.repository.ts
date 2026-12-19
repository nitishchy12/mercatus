import { Injectable } from "@nestjs/common";
import { JobStatus, Prisma } from "@mercatus/database";
import { PrismaService } from "../common/prisma/prisma.service";
import { CreateJobDto } from "./dto/create-job.dto";
import { JobsQueryDto } from "./dto/jobs-query.dto";
const jobInclude = { recruiter: { select: { id: true, profile: { select: { fullName: true } } } } } satisfies Prisma.JobInclude;
@Injectable()
export class JobsRepository {
  constructor(private readonly prisma: PrismaService) {}
  create(recruiterId: string, dto: CreateJobDto) { return this.prisma.job.create({ data: { ...dto, recruiterId, status: JobStatus.OPEN }, include: jobInclude }); }
  async list(query: JobsQueryDto) {
    const where: Prisma.JobWhereInput = { status: JobStatus.OPEN, deletedAt: null, ...(query.category ? { category: query.category } : {}), ...(query.isRemote === undefined ? {} : { isRemote: query.isRemote }) };
    const [items, total] = await this.prisma.$transaction([this.prisma.job.findMany({ where, include: jobInclude, orderBy: { createdAt: "desc" }, skip: (query.page - 1) * query.limit, take: query.limit }), this.prisma.job.count({ where })]);
    return { items, total, page: query.page, limit: query.limit, totalPages: Math.max(1, Math.ceil(total / query.limit)) };
  }
  findOpenById(id: string) { return this.prisma.job.findFirst({ where: { id, status: JobStatus.OPEN, deletedAt: null }, include: jobInclude }); }
  mine(recruiterId: string) { return this.prisma.job.findMany({ where: { recruiterId, deletedAt: null }, orderBy: { createdAt: "desc" }, include: { _count: { select: { applications: true } } } }); }
  findOwned(id: string, recruiterId: string) { return this.prisma.job.findFirst({ where: { id, recruiterId, deletedAt: null } }); }
  countMine(recruiterId: string) { return this.prisma.job.count({ where: { recruiterId, deletedAt: null } }); }
}
