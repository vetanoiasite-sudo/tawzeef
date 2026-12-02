import { httpClient } from '@/shared/api/httpClient'
import type { CreateJobSeekerLanguageFormValues } from '../schemas/jobSeekerLanguage.schema'
import type {
  CreateJobSeekerLanguagePayload,
  JobSeekerLanguage,
  UpdateJobSeekerLanguagePayload,
} from '../types/jobSeekerLanguage.types'

export function toLanguagePayload(values: CreateJobSeekerLanguageFormValues): CreateJobSeekerLanguagePayload {
  if (values.languageCode === '') throw new Error('languageCode is required')
  return {
    languageCode: values.languageCode,
    otherLanguageName: values.languageCode === 'Other' ? values.otherLanguageName.trim() : null,
    readingLevel: values.readingLevel,
    writingLevel: values.writingLevel,
    listeningLevel: values.listeningLevel,
    speakingLevel: values.speakingLevel,
  }
}

export const jobSeekerLanguageApi = {
  listMine: () => httpClient.get<JobSeekerLanguage[]>('/api/jobseekers/me/languages'),
  create: (values: CreateJobSeekerLanguageFormValues) =>
    httpClient.post<JobSeekerLanguage>('/api/jobseekers/me/languages', toLanguagePayload(values)),
  update: ({ id, payload }: { id: string; payload: UpdateJobSeekerLanguagePayload }) =>
    httpClient.put<JobSeekerLanguage>(`/api/jobseekers/me/languages/${id}`, payload),
  remove: (id: string) => httpClient.delete<void>(`/api/jobseekers/me/languages/${id}`),
}
