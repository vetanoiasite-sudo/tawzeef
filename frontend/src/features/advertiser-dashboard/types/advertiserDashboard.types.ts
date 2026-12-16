/** Mirrors backend/src/Tawzeef.Application/Features/Advertisers/AdvertiserDtos.cs and
 * Features/CommercialAds/CommercialAdDtos.cs. */

import type { CommercialAdPlacement } from '@/features/commercial-ads'

export type AdvertiserProfile = {
  id: string
  displayName: string
  representativeName: string | null
  companyPhone: string | null
  companyEmail: string | null
  logoUrl: string | null
}

export type UpdateAdvertiserProfilePayload = {
  displayName: string
  representativeName?: string
  companyPhone?: string
  companyEmail?: string
}

export type AdvertiserOfficeStatus = {
  officeId: string
  officeName: string
  city: string | null
  verificationStatus: string
}

export type CommercialAdStatusCode =
  | 'Draft'
  | 'SubmittedForReview'
  | 'UnderReview'
  | 'Rejected'
  | 'ApprovedAwaitingPayment'
  | 'Published'
  | 'Paused'
  | 'Expired'
  /** Closed by the office after a refund (2026-12-08). */
  | 'Closed'

export type CommercialAdPaymentInfo = {
  id: string
  paymentStatus: string
  amount: number
  currency: string
  paymentMethod: string
  paidAt: string | null
  receiptUrl: string
  /** 2026-12-16: the office's refund on this payment — no transfer image for the advertiser. */
  refund: { amount: number; currency: string; percent: number | null; refundedAt: string } | null
}

/** What the create/edit-ad form's package picker shows — active packages for whichever office
 * the advertiser picked, fetched from GET /api/advertiser/commercial-ads/packages?officeId=. */
export type CommercialAdPackageOption = {
  id: string
  name: string
  level: number
  price: number
  currency: string
  durationDays: number
  isActive: boolean
  placements: CommercialAdPlacement[]
}

export type CommercialAdListItem = {
  id: string
  title: string
  status: CommercialAdStatusCode
  submittedAt: string | null
  publishedAt: string | null
  expiresAt: string | null
  officeId: string
  officeName: string | null
  package: CommercialAdPackageOption | null
}

export type CommercialAdDetail = {
  id: string
  title: string
  imageUrl: string
  clickThroughUrl: string | null
  status: CommercialAdStatusCode
  submittedAt: string | null
  approvedAt: string | null
  rejectionReason: string | null
  publishedAt: string | null
  expiresAt: string | null
  officeId: string
  officeName: string | null
  payment: CommercialAdPaymentInfo | null
  package: CommercialAdPackageOption | null
  placementLevel: number | null

  /** The office's own number for ad-payment inquiries (confirmed 2026-12-01) — null until the
   * office sets one on their own profile. Shown once the ad is approved but not yet paid. */
  officePaymentContactPhone: string | null
  /** 2026-12-16: shown with "call the office to change it" once the ad can't be edited. */
  officePhone?: string | null
}

export type CreateCommercialAdPayload = {
  officeId: string
  commercialAdPackageId: string
  title: string
  clickThroughUrl?: string
  image: File
}

export type UpdateCommercialAdPayload = {
  commercialAdPackageId: string
  title: string
  clickThroughUrl?: string
}

export type CommercialAdQueryFilter = {
  status?: CommercialAdStatusCode
  pageIndex: number
  pageSize: number
}
