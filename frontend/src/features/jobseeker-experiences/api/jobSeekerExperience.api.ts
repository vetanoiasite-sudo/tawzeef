import { httpClient } from '@/shared/api/httpClient'
import { SELF_SUBJECT, type JobSeekerSubject } from '@/shared/jobSeekerSubject'
import type {
  CreateJobSeekerExperiencePayload,
  JobSeekerExperience,
  UpdateJobSeekerExperiencePayload,
} from '../types/jobSeekerExperience.types'

/** The job seeker's own endpoints — or a data-entry worker's (JobSeekerSubject). */
export function jobSeekerExperienceApiFor(subject: JobSeekerSubject) {
  return {
    listMine: () => httpClient.get<JobSeekerExperience[]>(`${subject.base}/experiences`),
    create: (payload: CreateJobSeekerExperiencePayload) =>
      httpClient.post<JobSeekerExperience>(`${subject.base}/experiences`, payload),
    update: ({ id, payload }: { id: string; payload: UpdateJobSeekerExperiencePayload }) =>
      httpClient.put<JobSeekerExperience>(`${subject.base}/experiences/${id}`, payload),
    remove: (id: string) => httpClient.delete<void>(`${subject.base}/experiences/${id}`),
  }
}

export const jobSeekerExperienceApi = jobSeekerExperienceApiFor(SELF_SUBJECT)
