/** Mirrors backend/src/Tawzeef.Application/Features/JobAdvertisements/JobAdvertisementDtos.cs
 * and Features/JobApplications/JobApplicationDtos.cs. */

import type { JobRequirementsRequest, RequiredLanguageResponse } from '@/shared/lib/jobRequirements'
import type { JobTermsRequest, JobTermsResponse } from '@/shared/lib/jobTerms'
import type { AdRefund } from '@/features/ad-refunds'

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
  /** Paid at a price that's no longer the package's current one (2026-12-03). */
  isOldPrice: boolean
  currentPackagePrice: number | null
  /** Authenticated GET (accounts endpoint, needs advertisementpayments.view). */
  receiptUrl: string
  /** The refund made against this payment, if any (2026-12-08). */
  refund: AdRefund | null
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
  categoryId: string | null
  categoryName: string | null
  status: JobAdvertisementStatusCode
  vacancyCount: number
  requiredJobTitle: string | null
  requiredCareerLevel: string | null
  requiredDetailedCareerLevel: string | null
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
  package: JobAdPackageOption | null
  /** 2026-12-08: drive the card's refund button. */
  isPaid: boolean
  isRefunded: boolean
  paidAmount: number | null
  paidCurrency: string | null
}

export type OfficeJobAdDetail = {
  id: string
  title: string
  description: string | null
  address: string | null
  /** Picked by the employer from the fixed list; the office confirms/changes it before approval. */
  categoryId: string | null
  categoryName: string | null
  requiredJobTitle: string | null
  requiredCareerLevel: string | null
  requiredDetailedCareerLevel: string | null
  requiredComputerSkills: boolean
  requiredEducationLevel: string | null
  requiredConscription: string | null
  requiredLanguages: RequiredLanguageResponse[]
  governorate: string | null
  city: string | null
  salaryMin: number | null
  /** 2026-12-03 job terms. */
  terms: JobTermsResponse
  vacancyCount: number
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
  employerDisplayName: string | null
  payment: AdvertisementPayment | null
  package: JobAdPackageOption | null

  /** Snapshotted from the package the employer picked at creation time (confirmed 2026-11-30 —
   * no longer at payment time) — null means the package has no CV cap (unlimited). */
  cvViewLimit: number | null
  cvViewsUsed: number
}

/** Mirrors backend's UpdateJobAdvertisementDto (same requirement fields the employer's own form
 * posts) — office-side correction, no re-approval triggered. */
export type UpdateJobAdPayload = JobRequirementsRequest & {
  title: string
  description?: string
  address?: string
  governorate?: string
  city?: string
  salaryMin?: number
  terms: JobTermsRequest
  vacancyCount: number
}

export type ReviewQueueFilter = {
  /** 2026-12-15: the list's search box (backend OfficeListSearch). */
  search?: string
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
  /** 2026-12-09: match with the ad (server JobMatchCalculator); the list is sorted by it. */
  matchPercent: number | null
  matchedConditions: number | null
  totalConditions: number | null
}

export type ApplicantsFilter = {
  pageIndex: number
  pageSize: number
}
