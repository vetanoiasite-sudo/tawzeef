import { httpClient } from '@/shared/api/httpClient'
import { SELF_SUBJECT, type JobSeekerSubject } from '@/shared/jobSeekerSubject'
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

/** The job seeker's own endpoints — or a data-entry worker's (JobSeekerSubject). */
export function jobSeekerLanguageApiFor(subject: JobSeekerSubject) {
  return {
    listMine: () => httpClient.get<JobSeekerLanguage[]>(`${subject.base}/languages`),
    create: (values: CreateJobSeekerLanguageFormValues) =>
      httpClient.post<JobSeekerLanguage>(`${subject.base}/languages`, toLanguagePayload(values)),
    update: ({ id, payload }: { id: string; payload: UpdateJobSeekerLanguagePayload }) =>
      httpClient.put<JobSeekerLanguage>(`${subject.base}/languages/${id}`, payload),
    remove: (id: string) => httpClient.delete<void>(`${subject.base}/languages/${id}`),
  }
}

export const jobSeekerLanguageApi = jobSeekerLanguageApiFor(SELF_SUBJECT)
