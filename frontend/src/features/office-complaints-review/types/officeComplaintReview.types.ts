/** Mirrors backend/src/Tawzeef.Application/Features/Complaints/ComplaintDtos.cs. */

export type ComplaintSubjectTypeCode = 'JobSeeker' | 'Employer'

export type ComplaintStatusCode =
  'New' | 'UnderReview' | 'WaitingForInformation' | 'Resolved' | 'Rejected' | 'Closed'

export type ComplaintValidityDecisionCode = 'Pending' | 'Valid' | 'Invalid'

export type OfficeDecisionTypeCode =
  'Suspend' | 'Reinstate' | 'StopCooperation' | 'ResumeCooperation'

export type OfficeComplaint = {
  id: string
  senderType: 'JobSeeker' | 'Employer'
  /** Who sent it — office views only (2026-12-03). */
  senderName: string | null
  subjectType: ComplaintSubjectTypeCode
  subjectId: string
  subjectName: string
  complaintText: string
  status: ComplaintStatusCode
  validityDecision: ComplaintValidityDecisionCode
  resolutionNotes: string | null
  createdAt: string
  /** 2026-12-15 (E2E): detail view only — the other party is already suspended / stopped here. */
  subjectIsBlocked?: boolean | null
}

export type ComplaintQueueFilter = {
  /** 2026-12-15: the list's search box (backend OfficeListSearch). */
  search?: string
  status?: ComplaintStatusCode
  validityDecision?: ComplaintValidityDecisionCode
  subjectType?: ComplaintSubjectTypeCode
  pageIndex: number
  pageSize: number
}
