import { httpClient } from '@/shared/api/httpClient'
import type {
  EmployerDocument,
  EmployerDocumentTypeCode,
  EmployerOfficeStatus,
  EmployerProfile,
  SubmitEmployerOfficesPayload,
  UpdateEmployerProfilePayload,
} from '../types/employerProfile.types'

export const employerProfileApi = {
  getMyProfile: () => httpClient.get<EmployerProfile>('/api/employers/me'),
  updateMyProfile: (payload: UpdateEmployerProfilePayload) =>
    httpClient.put<EmployerProfile>('/api/employers/me', payload),
  getMyOffices: () => httpClient.get<EmployerOfficeStatus[]>('/api/employers/me/offices'),
  /** Company name + logo — owner and company staff (2026-12-08). */
  getMyCard: () => httpClient.get<{ id: string; displayName: string; logoUrl: string | null; isOwner: boolean }>('/api/employers/me/card'),
  submitToOffices: (payload: SubmitEmployerOfficesPayload) =>
    httpClient.post<EmployerOfficeStatus[]>('/api/employers/me/offices', payload),
  uploadDocument: ({
    documentType,
    file,
  }: {
    documentType: EmployerDocumentTypeCode
    file: File
  }) => {
    const form = new FormData()
    form.append('DocumentType', documentType)
    form.append('File', file)
    return httpClient.post<EmployerDocument>('/api/employers/me/documents', form)
  },
  submitForReview: () => httpClient.post<EmployerProfile>('/api/employers/me/submit'),
  uploadLogo: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return httpClient.post<EmployerProfile>('/api/employers/me/logo', form)
  },
}
