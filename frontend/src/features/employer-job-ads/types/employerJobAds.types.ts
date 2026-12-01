/** Mirrors backend/src/Tawzeef.Application/Features/JobAdvertisements/JobAdvertisementDtos.cs
 * and Features/JobApplications/JobApplicationDtos.cs. */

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

export type EmploymentTypeCode = 'FullTime' | 'PartTime' | 'Contract'

/** Mirrors the same enums just added to the job seeker's own profile (JobSeekerProfile.CareerLevel
 * / DetailedCareerLevel) — informational requirement fields on the ad, never enforced against an
 * applicant's own profile. */
export type RequiredCareerLevelCode = 'Student' | 'Experienced' | 'Manager' | 'SeniorManagement' | 'Unspecified'

export type RequiredDetailedCareerLevelCode =
  'Intern' | 'Junior' | 'MidLevel' | 'Senior' | 'TeamLead' | 'SectionHead' | 'Manager' | 'Consultant'

export type AdvertisementPayment = {
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded'
  amount: number
  currency: string
  paymentMethod: string
  paidAt: string | null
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
  category: string | null
  status: JobAdvertisementStatusCode
  vacancyCount: number
  requiredCareerLevel: RequiredCareerLevelCode | null
  submittedAt: string | null
  publishedAt: string | null
  expiresAt: string | null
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
  experienceRequirement: string | null
  workingHours: string | null
  address: string | null
  category: string | null
  /** What the employer picked from the category search when it matched an existing one exactly —
   * CategoryAutocomplete's own doc comment. */
  suggestedCategoryId: string | null
  suggestedCategoryName: string | null
  governorate: string | null
  city: string | null
  employmentType: EmploymentTypeCode | null
  salaryMin: number | null
  salaryMax: number | null
  vacancyCount: number
  requiredCareerLevel: RequiredCareerLevelCode | null
  requiredDetailedCareerLevel: RequiredDetailedCareerLevelCode | null
  requiredComputerSkills: boolean
  status: JobAdvertisementStatusCode
  submittedAt: string | null
  approvedAt: string | null
  rejectionReason: string | null
  publishedAt: string | null
  expiresAt: string | null
  closedAt: string | null
  renewedFromAdvertisementId: string | null
  employerDisplayName: string | null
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

export type EmployerFacingStatusCode =
  'NotYetContacted' | 'ContactedInterviewScheduled' | 'ContactedRefused' | 'NoResponseAfterContact'

export type ApplicantListItem = {
  applicationId: string
  jobSeekerName: string
  appliedAt: string
  employerFacingStatus: EmployerFacingStatusCode
  withdrawnAt: string | null
  phone?: string | null
  email?: string | null
  cvDownloadUrl?: string | null
}

export type ApplicantsFilter = {
  pageIndex: number
  pageSize: number
}

/** The "open this applicant's profile" page — job title/skills/career summary/education/years
 * of experience/photo always present; phone/email/cvDownloadUrl follow the same payment gate as
 * ApplicantListItem (undefined, not null, until it passes). Deliberately never includes a
 * verification document (recommendation letter, national ID) — office-only. */
export type ApplicantProfile = {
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
}
