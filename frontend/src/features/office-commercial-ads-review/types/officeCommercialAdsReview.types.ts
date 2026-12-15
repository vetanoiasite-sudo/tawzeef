/** Mirrors backend/src/Tawzeef.Application/Features/CommercialAds/CommercialAdDtos.cs. */

import type { CommercialAdPlacement } from '@/features/commercial-ads'
import type { AdRefund } from '@/features/ad-refunds'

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
  /** Paid at a price that's no longer the package's current one (2026-12-03). */
  isOldPrice: boolean
  currentPackagePrice: number | null
  /** The refund made against this payment, if any (2026-12-08). */
  refund: AdRefund | null
}

/** What the advertiser picked at ad-creation time — present from Draft onward, independent of
 * payment status (confirmed 2026-11-30: the advertiser chooses, not the office). */
export type CommercialAdPackageInfo = {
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
  advertiserDisplayName: string | null
  officeId: string
  officeName: string | null
  package: CommercialAdPackageInfo | null
  /** 2026-12-08: drive the card's refund button. */
  isPaid: boolean
  isRefunded: boolean
  paidAmount: number | null
  paidCurrency: string | null
}

export type CommercialAdDetail = {
  id: string
  title: string
  imageUrl: string
  /** 2026-12-15: read from the stored file (null if unreadable); imageTooSmall = under 800×250. */
  imageWidth: number | null
  imageHeight: number | null
  imageTooSmall: boolean
  clickThroughUrl: string | null
  status: CommercialAdStatusCode
  submittedAt: string | null
  approvedAt: string | null
  rejectionReason: string | null
  publishedAt: string | null
  expiresAt: string | null
  officeId: string
  officeName: string | null
  advertiserDisplayName: string | null
  payment: CommercialAdPaymentInfo | null
  package: CommercialAdPackageInfo | null
  /** Snapshotted from Package.Level at payment-confirm time — which of the 3 placements this ad
   * actually shows in (CommercialAdPlacementRules), null until paid/published, and frozen from
   * then on even if the office later edits the package. */
  placementLevel: number | null
}

export type ReviewQueueFilter = {
  /** 2026-12-15: the list's search box (backend OfficeListSearch). */
  search?: string
  status?: CommercialAdStatusCode
  pageIndex: number
  pageSize: number
}
