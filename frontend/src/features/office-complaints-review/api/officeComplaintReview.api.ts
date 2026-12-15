import { httpClient } from '@/shared/api/httpClient'
import type {
  ComplaintQueueFilter,
  ComplaintValidityDecisionCode,
  OfficeComplaint,
  OfficeDecisionTypeCode,
} from '../types/officeComplaintReview.types'

/** Mirrors ComplaintDtos.cs's DecideResultDto (fixed 2026-12-03 — this used to expect a
 * JobSeekerProfileDto shape, so the success message always showed a blank status). Status is the
 * subject's new ReviewStatus (job seeker) or CooperationStatus (employer). */
export type DecideResult = {
  subjectId: string
  subjectName: string
  status: string
}

export const officeComplaintReviewApi = {
  listQueue: (filter: ComplaintQueueFilter) =>
    httpClient.getPaged<OfficeComplaint[]>('/api/office/complaints', {
      status: filter.status,
      validityDecision: filter.validityDecision,
      subjectType: filter.subjectType,
      search: filter.search || undefined,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getById: (id: string) => httpClient.get<OfficeComplaint>(`/api/office/complaints/${id}`),
  triage: ({
    id,
    validityDecision,
  }: {
    id: string
    validityDecision: ComplaintValidityDecisionCode
  }) =>
    httpClient.post<OfficeComplaint>(`/api/office/complaints/${id}/triage`, { validityDecision }),
  resolve: ({
    id,
    outcome,
    resolutionNotes,
  }: {
    id: string
    outcome: 'Resolved' | 'Rejected'
    resolutionNotes: string
  }) =>
    httpClient.post<OfficeComplaint>(`/api/office/complaints/${id}/resolve`, {
      outcome,
      resolutionNotes,
    }),
  decide: ({
    id,
    decisionType,
    reason,
  }: {
    id: string
    decisionType: OfficeDecisionTypeCode
    reason: string
  }) =>
    httpClient.post<DecideResult>(`/api/office/complaints/${id}/decide`, { decisionType, reason }),
}
