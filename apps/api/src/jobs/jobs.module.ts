import { Module } from "@nestjs/common";
import { JobsController } from "./jobs.controller";
import { JobsRepository } from "./jobs.repository";
import { JobsService } from "./jobs.service";
@Module({ controllers: [JobsController], providers: [JobsService, JobsRepository], exports: [JobsService, JobsRepository] }) export class JobsModule {}
