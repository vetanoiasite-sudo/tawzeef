import { httpClient } from '@/shared/api/httpClient'
import type {
  CreateJobSeekerExperiencePayload,
  JobSeekerExperience,
  UpdateJobSeekerExperiencePayload,
} from '../types/jobSeekerExperience.types'

export const jobSeekerExperienceApi = {
  listMine: () => httpClient.get<JobSeekerExperience[]>('/api/jobseekers/me/experiences'),
  create: (payload: CreateJobSeekerExperiencePayload) =>
    httpClient.post<JobSeekerExperience>('/api/jobseekers/me/experiences', payload),
  update: ({ id, payload }: { id: string; payload: UpdateJobSeekerExperiencePayload }) =>
    httpClient.put<JobSeekerExperience>(`/api/jobseekers/me/experiences/${id}`, payload),
  remove: (id: string) => httpClient.delete<void>(`/api/jobseekers/me/experiences/${id}`),
}
