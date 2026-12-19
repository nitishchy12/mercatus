import { api } from "@/lib/axios";
export type Role = "WORKER" | "RECRUITER";
export type Job = { id: string; title: string; description: string; category: string; skills: string[]; salaryMin?: string; salaryMax?: string; employmentType: string; isRemote: boolean; location?: string; status: string; createdAt: string; recruiter?: { profile?: { fullName: string } } };
export type Profile = { fullName: string; headline?: string; bio?: string; skills: string[]; location?: string; availability?: string; expectedHourlyRate?: string; linkedinUrl?: string; githubUrl?: string; educations: Education[]; experiences: Experience[] };
export type Education = { id: string; institution: string; degree: string; fieldOfStudy?: string; startDate: string; endDate?: string };
export type Experience = { id: string; company: string; title: string; description?: string; startDate: string; endDate?: string; isCurrent: boolean };
export type Application = { id: string; status: string; coverNote?: string; appliedAt: string; job: Job; worker?: { id: string; email: string; profile?: { fullName: string; headline?: string; skills: string[]; location?: string } } };
export const marketplaceApi = {
  profile: () => api.get<Profile>("/profiles/me").then((r) => r.data),
  updateProfile: (body: Record<string, unknown>) => api.patch<Profile>("/profiles/me", body).then((r) => r.data),
  addEducation: (body: Omit<Education, "id">) => api.post<Education>("/profiles/me/education", body).then((r) => r.data),
  removeEducation: (id: string) => api.delete(`/profiles/me/education/${id}`),
  addExperience: (body: Omit<Experience, "id">) => api.post<Experience>("/profiles/me/experience", body).then((r) => r.data),
  removeExperience: (id: string) => api.delete(`/profiles/me/experience/${id}`),
  jobs: (params?: { page?: number; category?: string }) => api.get<{ items: Job[]; total: number; page: number; totalPages: number }>("/jobs", { params }).then((r) => r.data),
  job: (id: string) => api.get<Job>(`/jobs/${id}`).then((r) => r.data),
  createJob: (body: Omit<Job, "id" | "createdAt" | "status" | "recruiter">) => api.post<Job>("/jobs", body).then((r) => r.data),
  myJobs: () => api.get<Job[]>("/jobs/mine").then((r) => r.data),
  apply: (jobId: string, coverNote?: string) => api.post<Application>("/applications", { jobId, coverNote }).then((r) => r.data),
  myApplications: () => api.get<Application[]>("/applications/mine").then((r) => r.data),
  applicants: (jobId: string) => api.get<Application[]>(`/jobs/${jobId}/applications`).then((r) => r.data),
  updateApplication: (id: string, status: string) => api.patch<Application>(`/applications/${id}/status`, { status }).then((r) => r.data),
};
