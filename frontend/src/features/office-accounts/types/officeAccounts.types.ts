/** Mirrors Tawzeef-Api/src/Tawzeef.Application/Features/Accounts/AccountsDtos.cs. */

/** 2026-12-08: money in (job-ad / commercial-ad payment) or money out (refund). */
export type AccountsEntryKind = 'JobAdPayment' | 'CommercialAdPayment' | 'Refund' | 'CvTopUp'

export type AccountsPaymentListItem = {
  id: string
  kind: AccountsEntryKind
  adKind: 'Job' | 'Commercial'
  adTitle: string
  employerDisplayName: string
  /** Negative for a refund. */
  amount: number
  currency: string
  paidAt: string | null
  /** Who confirmed the payment / made the refund. */
  recordedByName: string
  receiptUrl: string
  refundPercent: number | null
  /** Paid at a price that's no longer the package's current one (2026-12-03). */
  isOldPrice: boolean
  currentPackagePrice: number | null
  packageName: string | null
  /** CvTopUp bought as extra CVs (an upgrade shows packageName). 2026-12-09 */
  extraCvCount?: number | null
}

export type AccountsMonthSummary = {
  year: number
  month: number
  day: number | null
  totalIn: number
  totalRefunded: number
  /** totalIn − totalRefunded. */
  totalAmount: number
  currency: string
  paymentsCount: number
  refundsCount: number
}

export type AccountsFilter = {
  year?: number
  month?: number
  /** One day of the month — "حسابات اليوم". */
  day?: number
  employerName?: string
  pageIndex: number
  pageSize: number
}
