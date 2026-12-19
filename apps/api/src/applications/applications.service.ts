import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@mercatus/database";
import { JobsRepository } from "../jobs/jobs.repository";
import { ApplicationsRepository } from "./applications.repository";
import { CreateApplicationDto } from "./dto/create-application.dto";
import { UpdateApplicationStatusDto } from "./dto/update-application-status.dto";
@Injectable()
export class ApplicationsService {
  constructor(private readonly repository: ApplicationsRepository, private readonly jobsRepository: JobsRepository) {}
  async create(workerId: string, dto: CreateApplicationDto) {
    if (!await this.jobsRepository.findOpenById(dto.jobId)) throw new NotFoundException("Job not found");
    try { return await this.repository.create(workerId, dto.jobId, dto.coverNote); }
    catch (error) { if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new ConflictException("You have already applied to this job"); throw error; }
  }
  mine(workerId: string) { return this.repository.mine(workerId); }
  async forJob(recruiterId: string, jobId: string) { if (!await this.jobsRepository.findOwned(jobId, recruiterId)) throw new NotFoundException("Job not found"); return this.repository.forJob(jobId); }
  async updateStatus(recruiterId: string, id: string, dto: UpdateApplicationStatusDto) { if (!await this.repository.findForOwnedJob(id, recruiterId)) throw new NotFoundException("Application not found"); return this.repository.updateStatus(id, dto.status); }
  countMine(workerId: string) { return this.repository.countMine(workerId); }
}
