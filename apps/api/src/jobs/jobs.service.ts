import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateJobDto } from "./dto/create-job.dto";
import { JobsQueryDto } from "./dto/jobs-query.dto";
import { JobsRepository } from "./jobs.repository";
@Injectable()
export class JobsService {
  constructor(private readonly repository: JobsRepository) {}
  create(recruiterId: string, dto: CreateJobDto) { return this.repository.create(recruiterId, dto); }
  list(query: JobsQueryDto) { return this.repository.list(query); }
  async one(id: string) { const job = await this.repository.findOpenById(id); if (!job) throw new NotFoundException("Job not found"); return job; }
  mine(recruiterId: string) { return this.repository.mine(recruiterId); }
  countMine(recruiterId: string) { return this.repository.countMine(recruiterId); }
}
