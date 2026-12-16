import clsx from 'clsx'
import type { StatusTone } from '@/app/styles/theme'

/**
 * Visual variety for the notifications list (confirmed 2026-12-02: every notification used to
 * look identical regardless of type). Maps a backend `eventType` (e.g. "JobAdvertisement.Approved",
 * mirrors backend/src/Tawzeef.Application/**​/NotificationService.cs call sites) to a category icon
 * + a tone color. An eventType not in the lookups below (a future addition on the backend) still
 * renders — it just falls back to a plain bell / neutral tone instead of crashing.
 */

type Category =
  | 'complaint'
  | 'employerCooperation'
  | 'employerDocument'
  | 'employerProfile'
  | 'hiringFollowUp'
  | 'interview'
  | 'jobAdvertisement'
  | 'jobApplication'
  | 'jobSeekerDocument'
  | 'jobSeekerEmployment'
  | 'jobSeekerProfile'
  | 'suggestion'
  | 'commercialAd'
  | 'generic'

const CATEGORY_BY_PREFIX: Record<string, Category> = {
  Complaint: 'complaint',
  EmployerCooperation: 'employerCooperation',
  EmployerDocument: 'employerDocument',
  EmployerProfile: 'employerProfile',
  HiringFollowUp: 'hiringFollowUp',
  Interview: 'interview',
  JobAdvertisement: 'jobAdvertisement',
  JobApplication: 'jobApplication',
  JobSeekerDocument: 'jobSeekerDocument',
  JobSeekerEmployment: 'jobSeekerEmployment',
  JobSeekerProfile: 'jobSeekerProfile',
  Suggestion: 'suggestion',
  CommercialAd: 'commercialAd',
}

const TONE_BY_EVENT_TYPE: Record<string, StatusTone> = {
  'Complaint.ThresholdReached': 'danger',
  'Complaint.Resolved': 'success',
  'Complaint.Rejected': 'danger',
  'EmployerCooperation.Resumed': 'success',
  'EmployerCooperation.Stopped': 'danger',
  'EmployerDocument.Approved': 'success',
  'EmployerDocument.Rejected': 'danger',
  'EmployerProfile.Approved': 'success',
  'EmployerProfile.Rejected': 'danger',
  'EmployerProfile.DocumentsRequired': 'warning',
  'HiringFollowUp.CheckIn': 'warning',
  'HiringFollowUp.EmployerCheckIn': 'warning',
  'Interview.ReminderDayBefore': 'warning',
  'Interview.Scheduled': 'info',
  'Interview.SeekerFeedbackRequest': 'warning',
  'Interview.StatusChanged': 'info',
  'JobAdvertisement.Approved': 'success',
  'JobAdvertisement.Rejected': 'danger',
  'JobAdvertisement.Published': 'success',
  'JobAdvertisement.Submitted': 'info',
  'JobAdvertisement.ReSubmitted': 'info',
  'JobAdvertisement.ExpiringSoon': 'warning',
  'JobAdvertisement.NewInCategory': 'info',
  'JobApplication.PendingReminder': 'warning',
  'JobApplication.StatusChanged': 'info',
  'JobApplication.Submitted': 'info',
  'JobApplication.Withdrawn': 'warning',
  'JobSeekerDocument.Approved': 'success',
  'JobSeekerDocument.Rejected': 'danger',
  'JobSeekerEmployment.CheckIn': 'warning',
  'JobSeekerEmployment.LeftJob': 'danger',
  'JobSeekerEmployment.Started': 'success',
  'JobSeekerProfile.Approved': 'success',
  'JobSeekerProfile.Reinstated': 'success',
  'JobSeekerProfile.Rejected': 'danger',
  'JobSeekerProfile.Suspended': 'danger',
  'Suggestion.Responded': 'info',
  'Suggestion.Submitted': 'info',
  'CommercialAd.Approved': 'success',
  'CommercialAd.Rejected': 'danger',
  'CommercialAd.Published': 'success',
  'CommercialAd.Submitted': 'info',
}

function resolveCategory(eventType: string): Category {
  return CATEGORY_BY_PREFIX[eventType.split('.')[0] ?? ''] ?? 'generic'
}

function resolveTone(eventType: string): StatusTone {
  return TONE_BY_EVENT_TYPE[eventType] ?? 'neutral'
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  neutral: 'bg-neutral/10 text-neutral',
  info: 'bg-info/10 text-info',
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3a5 5 0 0 0-5 5v3.5c0 .9-.3 1.8-.9 2.5L5 15.5h14l-1.1-1.5a4 4 0 0 1-.9-2.5V8a5 5 0 0 0-5-5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M10 18a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function ComplaintIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 4 3 19h18L12 4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 10v3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="16.3" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function BriefcaseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="7" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 12h18" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function DocumentIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

function DocumentTextIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 13h7M8.5 16.3h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 20V6a1 1 0 0 1 1-1h7v15" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 10h7a1 1 0 0 1 1 1v9" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7 9h1M7 12h1M7 15h1M16 14h1M16 17h1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M3 20h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function ClipboardCheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="6" y="4" width="12" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9 4V3.3A1.3 1.3 0 0 1 10.3 2h3.4A1.3 1.3 0 0 1 15 3.3V4" stroke="currentColor" strokeWidth="1.7" />
      <path d="m9 13 2 2 4-4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 9.5h17" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function MegaphoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M17 9a4 4 0 0 1 0 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8.5" r="3.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function LightbulbIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M9 18h6M10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V16h5.4v-.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="8.5" cy="9.5" r="1.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="m3 17 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const ICON_BY_CATEGORY: Record<Category, () => React.JSX.Element> = {
  complaint: ComplaintIcon,
  employerCooperation: BriefcaseIcon,
  employerDocument: DocumentIcon,
  employerProfile: BuildingIcon,
  hiringFollowUp: ClipboardCheckIcon,
  interview: CalendarIcon,
  jobAdvertisement: MegaphoneIcon,
  jobApplication: DocumentTextIcon,
  jobSeekerDocument: DocumentIcon,
  jobSeekerEmployment: BriefcaseIcon,
  jobSeekerProfile: UserIcon,
  suggestion: LightbulbIcon,
  commercialAd: ImageIcon,
  generic: BellIcon,
}

export function NotificationIcon({ eventType }: { eventType: string }) {
  const tone = resolveTone(eventType)
  const Icon = ICON_BY_CATEGORY[resolveCategory(eventType)]
  return (
    <span
      className={clsx('flex size-9 shrink-0 items-center justify-center rounded-full', TONE_CLASSES[tone])}
    >
      <Icon />
    </span>
  )
}
