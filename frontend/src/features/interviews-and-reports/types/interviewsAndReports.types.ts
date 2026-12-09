import type { ApplicationStage, SeekerApplicationStatus } from '@/shared/lib/applicationStages'
/** Mirrors backend/src/Tawzeef.Application/Features/Interviews/*. */

export type InterviewStatusCode = 'Scheduled' | 'Completed' | 'Cancelled' | 'NoShow'
export type AttendanceResultCode = 'Attended' | 'DidNotAttend'
export type FollowUpReportStatusCode = 'PendingDue' | 'Completed' | 'Overdue'
export type ApplicantEvaluationOutcomeCode =
  'Suitable' | 'NotSuitable' | 'DidNotAttend' | 'RefusedJob'

export type Interview = {
  id: string
  scheduledAt: string | null
  locationOrMeetingDetails: string | null
  status: InterviewStatusCode
}

export type CreateInterviewValues = {
  scheduledAt: string
  locationOrMeetingDetails: string
}

export type UpdateInterviewValues = {
  scheduledAt: string
  locationOrMeetingDetails: string
  status: InterviewStatusCode | ''
}

export type InterviewReport = {
  id: string
  attendance: AttendanceResultCode
  interviewResult: string | null
  employerEvaluation: string | null
  strengths: string | null
  concerns: string | null
  recommendation: string | null
  notes: string | null
  creationDate: string
}

export type CreateInterviewReportValues = {
  attendance: AttendanceResultCode
  interviewResult: string
  employerEvaluation: string
  strengths: string
  concerns: string
  recommendation: string
  notes: string
}

export type ApplicantEvaluation = {
  id: string
  outcome: ApplicantEvaluationOutcomeCode
  notes: string | null
  submittedAt: string
}

export type CreateEvaluationValues = {
  outcome: ApplicantEvaluationOutcomeCode | ''
  notes: string
}

export type HiringFollowUp = {
  id: string
  jobApplicationId: string
  hiredAt: string
  dueAt: string
  status: FollowUpReportStatusCode
  stillEmployed: boolean | null
  employerSatisfied: boolean | null
  jobSeekerSatisfied: boolean | null
  notes: string | null
  completedAt: string | null
  /** The company's own answer to the monthly check (2026-12-09). */
  employerNotes?: string | null
  employerRespondedAt?: string | null
}

export type CompleteHiringFollowUpValues = {
  stillEmployed: boolean | null
  employerSatisfied: boolean | null
  jobSeekerSatisfied: boolean | null
  notes: string
}

export type HiringFollowUpListItem = {
  id: string
  jobApplicationId: string
  jobSeekerName: string
  employerDisplayName: string
  jobTitle: string
  hiredAt: string
  dueAt: string
  status: FollowUpReportStatusCode
}

export type HiringFollowUpQuery = {
  pageIndex: number
  pageSize: number
}

/** 2026-12-09: one applicant's step-by-step flow (ApplicationFlowDtos.cs). */
export type ApplicationFlow = {
  applicationId: string
  jobAdvertisementId: string
  adTitle: string
  employerDisplayName: string | null
  jobSeekerName: string
  appliedAt: string
  withdrawnAt: string | null
  stage: ApplicationStage
  seekerStatus: SeekerApplicationStatus
  lastStatusChangedAt: string | null
  isAdPaid: boolean
  interview: Interview | null
  /** Not sent to the job seeker. */
  report: InterviewReport | null
  hiredAt: string | null
  followUp: HiringFollowUp | null
}

export type RejectReason = 'NotSuitable' | 'NoResponse' | 'ApplicantDeclined'

export type InterviewResultValues = {
  attended: boolean
  accepted?: boolean
  /** yyyy-mm-dd */
  startDate?: string
  strengths?: string
  concerns?: string
  notes?: string
}
