import { httpClient } from '@/shared/api/httpClient'
import type { Complaint, ComplaintSubjectOption, CreateComplaintPayload } from '../types/complaint.types'

export const complaintApi = {
  create: (payload: CreateComplaintPayload) =>
    httpClient.post<Complaint>('/api/complaints', payload),
  listSubjects: () => httpClient.get<ComplaintSubjectOption[]>('/api/complaints/subjects'),
  listMine: (pageIndex: number, pageSize: number) =>
    httpClient.getPaged<Complaint[]>('/api/complaints/mine', { pageIndex, pageSize }),
}
