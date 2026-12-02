import { httpClient } from '@/shared/api/httpClient'
import type {
  CreateJobSeekerLanguagePayload,
  JobSeekerLanguage,
  UpdateJobSeekerLanguagePayload,
} from '../types/jobSeekerLanguage.types'

export const jobSeekerLanguageApi = {
  listMine: () => httpClient.get<JobSeekerLanguage[]>('/api/jobseekers/me/languages'),
  create: (payload: CreateJobSeekerLanguagePayload) =>
    httpClient.post<JobSeekerLanguage>('/api/jobseekers/me/languages', payload),
  update: ({ id, payload }: { id: string; payload: UpdateJobSeekerLanguagePayload }) =>
    httpClient.put<JobSeekerLanguage>(`/api/jobseekers/me/languages/${id}`, payload),
  remove: (id: string) => httpClient.delete<void>(`/api/jobseekers/me/languages/${id}`),
}
