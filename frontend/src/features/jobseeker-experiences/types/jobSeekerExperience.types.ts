/** Mirrors backend/src/Tawzeef.Application/Features/JobSeekers/JobSeekerExperienceDtos.cs. */

export type JobSeekerExperience = {
  id: string
  companyName: string
  jobTitle: string
  responsibilities: string | null
  startDate: string
  /** null = still working here. */
  endDate: string | null
}

export type CreateJobSeekerExperiencePayload = {
  companyName: string
  jobTitle: string
  responsibilities?: string
  startDate: string
  /** Omitted = still working here. */
  endDate?: string
}

export type UpdateJobSeekerExperiencePayload = CreateJobSeekerExperiencePayload
