import { httpClient } from '@/shared/api/httpClient'
import type {
  JobSeekerDocument,
  JobSeekerDocumentTypeCode,
  JobSeekerOfficeStatus,
  JobSeekerProfile,
  SubmitJobSeekerOfficesPayload,
  UpdateDesiredCategoryPayload,
  UpdateJobSeekerProfilePayload,
} from '../types/jobSeekerProfile.types'

export const jobSeekerProfileApi = {
  getMyProfile: () => httpClient.get<JobSeekerProfile>('/api/jobseekers/me'),
  updateMyProfile: (payload: UpdateJobSeekerProfilePayload) =>
    httpClient.put<JobSeekerProfile>('/api/jobseekers/me', payload),
  updateDesiredCategory: (payload: UpdateDesiredCategoryPayload) =>
    httpClient.put<JobSeekerProfile>('/api/jobseekers/me/desired-category', payload),
  // Confirmed 2026-11-30: just notifies the job seeker's own offices, no gating — the desired
  // category selection itself (above) stays untouched.
  suggestCategory: (name: string) =>
    httpClient.post<void>('/api/jobseekers/me/suggest-category', { name }),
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
    return httpClient.post<JobSeekerDocument>('/api/jobseekers/me/documents', form)
  },
  submitForReview: () => httpClient.post<JobSeekerProfile>('/api/jobseekers/me/submit'),
  getMyOffices: () => httpClient.get<JobSeekerOfficeStatus[]>('/api/jobseekers/me/offices'),
  submitToOffices: (payload: SubmitJobSeekerOfficesPayload) =>
    httpClient.post<JobSeekerOfficeStatus[]>('/api/jobseekers/me/offices', payload),
  uploadPhoto: (file: File) => {
    const form = new FormData()
    form.append('File', file)
    return httpClient.post<JobSeekerProfile>('/api/jobseekers/me/photo', form)
  },
  getPhoto: () => httpClient.getBlob('/api/jobseekers/me/photo'),
}
