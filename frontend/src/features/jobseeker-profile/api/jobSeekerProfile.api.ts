import { httpClient } from '@/shared/api/httpClient'
import { SELF_SUBJECT, type JobSeekerSubject } from '@/shared/jobSeekerSubject'
import type {
  JobSeekerDocument,
  JobSeekerDocumentTypeCode,
  JobSeekerOfficeStatus,
  JobSeekerProfile,
  SubmitJobSeekerOfficesPayload,
  UpdateDesiredCategoryPayload,
  UpdateJobSeekerProfilePayload,
} from '../types/jobSeekerProfile.types'

/** The job seeker's own profile endpoints — or, for office data entry, a worker's (same shapes,
 * see JobSeekerSubject). */
export function jobSeekerProfileApiFor(subject: JobSeekerSubject) {
  return {
    getMyProfile: () => httpClient.get<JobSeekerProfile>(subject.profilePath),
    updateMyProfile: (payload: UpdateJobSeekerProfilePayload) =>
      httpClient.put<JobSeekerProfile>(subject.profilePath, payload),
    updateDesiredCategory: (payload: UpdateDesiredCategoryPayload) =>
      httpClient.put<JobSeekerProfile>(`${subject.base}/desired-category`, payload),
    uploadDocument: ({
      documentType,
      file,
    }: {
      documentType: JobSeekerDocumentTypeCode
      file: File
    }) => {
      const form = new FormData()
      form.append('DocumentType', documentType)
      form.append('File', file)
      return httpClient.post<JobSeekerDocument>(`${subject.base}/documents`, form)
    },
    submitForReview: () => httpClient.post<JobSeekerProfile>(`${subject.base}/submit`),
    getMyOffices: () => httpClient.get<JobSeekerOfficeStatus[]>(`${subject.base}/offices`),
    submitToOffices: (payload: SubmitJobSeekerOfficesPayload) =>
      httpClient.post<JobSeekerOfficeStatus[]>(`${subject.base}/offices`, payload),
    uploadPhoto: (file: File) => {
      const form = new FormData()
      form.append('File', file)
      return httpClient.post<JobSeekerProfile>(`${subject.base}/photo`, form)
    },
    getPhoto: () => httpClient.getBlob(`${subject.base}/photo`),
  }
}

export const jobSeekerProfileApi = jobSeekerProfileApiFor(SELF_SUBJECT)
