import type { ApplicationStage } from '@/shared/lib/applicationStages'
import type { CvTopUp } from '@/shared/lib/cvTopUps'
/** Mirrors backend/src/Tawzeef.Application/Features/JobAdvertisements/JobAdvertisementDtos.cs
 * and Features/JobApplications/JobApplicationDtos.cs. */

import type { RequiredLanguageResponse } from '@/shared/lib/jobRequirements'
import type { JobTermsResponse } from '@/shared/lib/jobTerms'
import type { JobSeekerBackground } from '@/features/jobseeker-profile'

export type JobAdvertisementStatusCode =
  | 'Draft'
  | 'SubmittedForReview'
  | 'UnderReview'
  | 'Rejected'
  | 'ApprovedAwaitingPayment'
  | 'PaymentPending'
  | 'Paid'
  | 'Published'
  | 'Paused'
  | 'Closed'
  | 'Expired'
  | 'Cancelled'

/** Mirrors the job seeker's own profile enums; 'Unspecified' only appears on legacy ads (new ads
 * send null for "غير ملزم"). */
export type RequiredCareerLevelCode = 'Student' | 'Experienced' | 'Manager' | 'SeniorManagement' | 'Unspecified'

export type RequiredDetailedCareerLevelCode =
  'Intern' | 'Junior' | 'MidLevel' | 'Senior' | 'TeamLead' | 'SectionHead' | 'Manager' | 'Consultant'

/** The office's refund on this payment as the payer sees it (2026-12-16) — no transfer image. */
export type PayerRefund = {
  amount: number
  currency: string
  percent: number | null
  refundedAt: string
}

export type AdvertisementPayment = {
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded'
  amount: number
  currency: string
  paymentMethod: string
  paidAt: string | null
  refund: PayerRefund | null
}

/** What the create/edit-ad form's package picker shows — active packages for whichever office
 * the employer picked, fetched from GET /api/employer/job-advertisements/packages?officeId=
 * (confirmed 2026-11-30: the employer chooses the package at creation time, not the office at
 * payment time). */
export type JobAdPackageOption = {
  id: string
  name: string
  level: number
  price: number
  currency: string
  cvViewLimit: number | null
  durationDays: number
  isActive: boolean
}

export type JobAdListItem = {
  id: string
  title: string
  city: string | null
  categoryId: string | null
  categoryName: string | null
  status: JobAdvertisementStatusCode
  vacancyCount: number
  requiredJobTitle: string | null
  requiredCareerLevel: RequiredCareerLevelCode | null
  requiredDetailedCareerLevel: RequiredDetailedCareerLevelCode | null
  requiredComputerSkills: boolean
  requiredEducationLevel: string | null
  requiredExperience: string | null
  requiredConscription: string | null
  submittedAt: string | null
  publishedAt: string | null
  expiresAt: string | null
  /** 2026-12-09: the 3-day payment deadline (null once paid) / when it stopped for non-payment. */
  paymentDueAt: string | null
  stoppedForNonPaymentAt: string | null
  employerDisplayName: string | null
  /** Which office this ad posts through — shown now that an employer may post through several
   * (confirmed 2026-11-24). */
  officeId: string
  officeName: string | null
  package: JobAdPackageOption | null
}

export type JobAdDetail = {
  id: string
  title: string
  description: string | null
  address: string | null
  categoryId: string | null
  categoryName: string | null
  governorate: string | null
  city: string | null
  /** The minimum salary (2026-12-03: no maximum anymore). */
  salaryMin: number | null
  vacancyCount: number
  /** 2026-12-03 job terms. */
  terms: JobTermsResponse
  requiredCareerLevel: RequiredCareerLevelCode | null
  requiredDetailedCareerLevel: RequiredDetailedCareerLevelCode | null
  requiredComputerSkills: boolean
  requiredJobTitle: string | null
  requiredEducationLevel: string | null
  requiredConscription: string | null
  requiredLanguages: RequiredLanguageResponse[]
  status: JobAdvertisementStatusCode
  submittedAt: string | null
  approvedAt: string | null
  rejectionReason: string | null
  publishedAt: string | null
  expiresAt: string | null
  /** 2026-12-09: the 3-day payment deadline (null once paid) / when it stopped for non-payment. */
  paymentDueAt: string | null
  stoppedForNonPaymentAt: string | null
  closedAt: string | null
  renewedFromAdvertisementId: string | null
  employerDisplayName: string | null
  /** The company account (owner or staff) that created the ad — 2026-12-08. */
  createdByName?: string | null
  officeId: string
  officeName: string | null
  payment: AdvertisementPayment | null
  package: JobAdPackageOption | null

  /** Snapshotted from the package the employer picked at creation time (confirmed 2026-11-30 —
   * no longer at payment time) — null means the package has no CV cap (unlimited). */
  cvViewLimit: number | null
  cvViewsUsed: number

  /** The office's own number for ad-payment inquiries (confirmed 2026-12-01) — null until the
   * office sets one on their own profile. Shown once the ad is Published but not yet paid. */
  officePaymentContactPhone: string | null
}

export type JobAdQueryFilter = {
  status?: JobAdvertisementStatusCode
  pageIndex: number
  pageSize: number
}

/** 2026-12-09: the applicant's step (shared/lib/applicationStages). */
export type EmployerFacingStatusCode = ApplicationStage

export type ApplicantListItem = {
  applicationId: string
  jobSeekerName: string
  appliedAt: string
  employerFacingStatus: EmployerFacingStatusCode
  withdrawnAt: string | null
  phone?: string | null
  email?: string | null
  cvDownloadUrl?: string | null
  /** 2026-12-15 (E2E): the office approved a CV for them — the CV button shows only then. */
  hasApprovedCv?: boolean
  /** 2026-12-09: how well the applicant fits the ad (server JobMatchCalculator); lists are sorted by it. */
  matchPercent: number | null
  matchedConditions: number | null
  totalConditions: number | null
  /** Before the ad's payment is confirmed the company can't record a contact result (2026-12-09). */
  isAdPaid: boolean
}

export type ApplicantsFilter = {
  pageIndex: number
  pageSize: number
}

/** The "open this applicant's profile" page — job title/skills/career summary/education/years
 * of experience/photo always present; phone/email/cvDownloadUrl follow the same payment gate as
 * ApplicantListItem (undefined, not null, until it passes). Deliberately never includes a
 * verification document (recommendation letter, national ID) — office-only. */
/** Mirrors ApplicantProfileDto — JobSeekerBackground adds the structured job data (career
 * level, education, computer skills, languages, experiences; confirmed 2026-12-03). */
export type ApplicantProfile = JobSeekerBackground & {
  applicationId: string
  jobSeekerName: string
  jobTitle: string | null
  skills: string | null
  careerSummary: string | null
  education: string | null
  yearsOfExperience: number | null
  hasPhoto: boolean
  employerFacingStatus: EmployerFacingStatusCode
  appliedAt: string
  phone?: string | null
  email?: string | null
  cvDownloadUrl?: string | null
  /** 2026-12-15 (E2E): the office approved a CV for them — the CV button shows only then. */
  hasApprovedCv?: boolean
  /** 2026-12-09: how well the applicant fits the ad (server JobMatchCalculator); lists are sorted by it. */
  matchPercent: number | null
  matchedConditions: number | null
  totalConditions: number | null
  /** Before the ad's payment is confirmed the company can't record a contact result (2026-12-09). */
  isAdPaid: boolean
}

/** 2026-12-09: seeing more CVs on a paid ad — package upgrade or extra CVs (CvTopUpDtos.cs). */
export type { CvTopUp, CvTopUpKind, CvTopUpStatus } from '@/shared/lib/cvTopUps'

export type CvUpgradeOption = {
  packageId: string
  name: string
  /** null = unlimited */
  cvViewLimit: number | null
  durationDays: number
  extraDays: number
  amount: number
  currency: string
}

export type CvTopUpOptions = {
  canRequest: boolean
  reason: string | null
  cvViewLimit: number | null
  cvViewsUsed: number
  upgrades: CvUpgradeOption[]
  /** null = the office doesn't sell extra CVs */
  extraCvPrice: number | null
  currency: string
  officePaymentContactPhone: string | null
  pending: CvTopUp | null
  history: CvTopUp[]
}

export type RequestCvTopUpPayload =
  | { kind: 'PackageUpgrade'; toPackageId: string }
  | { kind: 'ExtraCvs'; extraCvCount: number }
