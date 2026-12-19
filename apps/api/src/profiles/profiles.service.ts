import { Injectable, NotFoundException } from "@nestjs/common";
import { ProfilesRepository } from "./profiles.repository";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { CreateEducationDto } from "./dto/create-education.dto";
import { CreateExperienceDto } from "./dto/create-experience.dto";
@Injectable()
export class ProfilesService {
  constructor(private readonly repository: ProfilesRepository) {}
  async me(userId: string) { const profile = await this.repository.getByUserId(userId); if (!profile) throw new NotFoundException("Profile not found"); return profile; }
  async update(userId: string, data: UpdateProfileDto) { await this.me(userId); return this.repository.update(userId, data); }
  addEducation(userId: string, data: CreateEducationDto) { return this.repository.addEducation(userId, data); }
  addExperience(userId: string, data: CreateExperienceDto) { return this.repository.addExperience(userId, data); }
  async deleteEducation(userId: string, id: string) { if ((await this.repository.deleteEducation(userId, id)).count !== 1) throw new NotFoundException("Education not found"); }
  async deleteExperience(userId: string, id: string) { if ((await this.repository.deleteExperience(userId, id)).count !== 1) throw new NotFoundException("Experience not found"); }
}
