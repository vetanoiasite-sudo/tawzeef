/** Mirrors backend/src/Tawzeef.Application/Features/Accounts/AccountsDtos.cs. */

export type AccountsPaymentListItem = {
  id: string
  employerDisplayName: string
  amount: number
  currency: string
  paidAt: string | null
  recordedByName: string
  receiptUrl: string
  /** Paid at a price that's no longer the package's current one (2026-12-03). */
  isOldPrice: boolean
  currentPackagePrice: number | null
  packageName: string | null
}

export type AccountsMonthSummary = {
  year: number
  month: number
  totalAmount: number
  currency: string
  paymentsCount: number
}

export type AccountsFilter = {
  year?: number
  month?: number
  employerName?: string
  pageIndex: number
  pageSize: number
}
