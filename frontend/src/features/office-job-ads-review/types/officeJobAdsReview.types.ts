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

export type AdvertisementPayment = {
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded'
  amount: number
  currency: string
  paymentMethod: string
  paidAt: string | null
}

/** The package the employer picked at ad-creation time (confirmed 2026-11-30) — present from
 * Draft onward, independent of approval/payment status. */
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

export type OfficeJobAdListItem = {
  id: string
  title: string
  city: string | null
  /** The employer's own free-text suggestion — never authoritative. */
  category: string | null
  /** The office-assigned real category's name, once set (JobAdvertisement.CategoryId's backend
   * doc comment) — null until assigned. */
  categoryName: string | null
  status: JobAdvertisementStatusCode
  vacancyCount: number
  submittedAt: string | null
  publishedAt: string | null
  expiresAt: string | null
  employerDisplayName: string | null
  package: JobAdPackageOption | null
}

export type OfficeJobAdDetail = {
  id: string
  title: string
  description: string | null
  experienceRequirement: string | null
  workingHours: string | null
  address: string | null
  /** The employer's own free-text suggestion — never authoritative. */
  category: string | null
  /** The office-assigned real category's id/name, once set — null until assigned
   * (JobAdvertisement.CategoryId's backend doc comment). Approval is blocked until this is set. */
  categoryId: string | null
  categoryName: string | null
  /** What the employer picked from the search when it matched an existing category exactly —
   * lets this screen pre-fill the assignment picker and show "already matched" vs "new" at a glance. */
  suggestedCategoryId: string | null
  suggestedCategoryName: string | null
  governorate: string | null
  city: string | null
  employmentType: string | null
  salaryMin: number | null
  salaryMax: number | null
  vacancyCount: number
  status: JobAdvertisementStatusCode
  submittedAt: string | null
  approvedAt: string | null
  rejectionReason: string | null
  publishedAt: string | null
  expiresAt: string | null
  closedAt: string | null
  employerDisplayName: string | null
  payment: AdvertisementPayment | null
  package: JobAdPackageOption | null

  /** Snapshotted from the package the employer picked at creation time (confirmed 2026-11-30 —
   * no longer at payment time) — null means the package has no CV cap (unlimited). */
  cvViewLimit: number | null
  cvViewsUsed: number
}

/** Mirrors backend's UpdateJobAdvertisementDto (same shape the employer's own edit form posts) —
 * office-side correction of a typo the employer got wrong, no re-approval triggered. */
export type UpdateJobAdPayload = {
  title: string
  description?: string
  experienceRequirement?: string
  workingHours?: string
  address?: string
  category?: string
  governorate?: string
  city?: string
  employmentType?: string
  salaryMin?: number
  salaryMax?: number
  vacancyCount: number
}

export type ReviewQueueFilter = {
  status?: JobAdvertisementStatusCode
  /** Confirmed 2026-11-30: the office dashboard's "awaiting payment" stat — Published ads with no
   * Paid payment yet (replaces the old ApprovedAwaitingPayment status filter, now that approval
   * publishes directly). Combine with status: 'Published'. */
  awaitingPaymentOnly?: boolean
  pageIndex: number
  pageSize: number
}

export type OfficeApplicantListItem = {
  applicationId: string
  jobSeekerName: string
  appliedAt: string
  employerFacingStatus: string
  withdrawnAt: string | null
  phone?: string | null
  email?: string | null
}

export type ApplicantsFilter = {
  pageIndex: number
  pageSize: number
}
