import { formatNumber } from '@/shared/lib/formatNumber'

/**
 * 2026-12-09: a company's request to see more CVs on a paid ad (package upgrade or extra CVs) —
 * shared by the company's ad page and the office's (server: CvTopUpDtos.cs).
 */
export type CvTopUpKind = 'PackageUpgrade' | 'ExtraCvs'
export type CvTopUpStatus = 'Pending' | 'Paid' | 'Cancelled' | 'Rejected'

export type CvTopUp = {
  id: string
  jobAdvertisementId: string
  kind: CvTopUpKind
  toPackageName: string | null
  extraCvCount: number | null
  extraDays: number
  amount: number
  currency: string
  status: CvTopUpStatus
  requestedAt: string
  requestedByName: string | null
  paidAt: string | null
  cvViewLimitBefore: number | null
  cvViewLimitAfter: number | null
  rejectionReason: string | null
  /** Office only: the receipt of a paid request. */
  receiptUrl: string | null
}

export const formatMoney = (amount: number, currency: string) =>
  `${formatNumber(amount)} ${currency === 'EGP' ? 'جنيه' : currency}`

/** "من غير حد" or "30 CV". */
export const formatCvLimit = (limit: number | null) => (limit == null ? 'من غير حد' : `${formatNumber(limit)} CV`)

export function describeTopUp(t: Pick<CvTopUp, 'kind' | 'toPackageName' | 'extraDays' | 'extraCvCount'>): string {
  return t.kind === 'PackageUpgrade'
    ? `ترقية إلى ${t.toPackageName ?? 'باقة أعلى'}${t.extraDays > 0 ? ` (+${t.extraDays} يوم)` : ''}`
    : `${formatNumber(t.extraCvCount ?? 0)} CV زيادة`
}
