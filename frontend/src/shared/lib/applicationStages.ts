/**
 * 2026-12-09 (product owner): one clear step for every applicant — the server's
 * EmployerApplicationOutcome (ApplicationFlowService). The same words on the company's list, the
 * applicant's page and the office's pages.
 */
export type ApplicationStage =
  | 'NotYetContacted'
  | 'ContactedInterviewScheduled'
  | 'ContactedRefused'
  | 'NoResponseAfterContact'
  | 'Hired'
  | 'RejectedAfterInterview'
  | 'DidNotAttendInterview'
  | 'ApplicantDeclined'

/** What the job seeker sees (JobSeekerApplicationStatus). */
export type SeekerApplicationStatus = 'NotContacted' | 'ContactedNotSuitable' | 'ContactedInterviewScheduled' | 'Hired'

export const STAGE_LABEL: Record<ApplicationStage, string> = {
  NotYetContacted: 'جديد — مستني قرارك',
  ContactedInterviewScheduled: 'مقابلة محددة',
  ContactedRefused: 'مرفوض — مش مناسب',
  NoResponseAfterContact: 'مرفوض — مردّش على التواصل',
  Hired: 'اتقبل واتعيّن',
  RejectedAfterInterview: 'مرفوض بعد المقابلة',
  DidNotAttendInterview: 'محضرش المقابلة',
  ApplicantDeclined: 'المتقدم اعتذر',
}

/** The next thing the company should do — shown under the step on the list. */
export const STAGE_NEXT_STEP: Partial<Record<ApplicationStage, string>> = {
  NotYetContacted: 'الخطوة الجاية: حدد مقابلة أو ارفض',
  ContactedInterviewScheduled: 'الخطوة الجاية: سجّل نتيجة المقابلة بعد ما تتم',
  DidNotAttendInterview: 'تقدر تحدد له ميعاد تاني',
}

export const SEEKER_STATUS_LABEL: Record<SeekerApplicationStatus, string> = {
  NotContacted: 'لسه بيتراجع',
  ContactedInterviewScheduled: 'عندك مقابلة',
  ContactedNotSuitable: 'متقبلتش المرة دي',
  Hired: 'اتقبلت',
}

export const isRejectedStage = (s: string) =>
  ['ContactedRefused', 'NoResponseAfterContact', 'RejectedAfterInterview', 'DidNotAttendInterview', 'ApplicantDeclined'].includes(s)
