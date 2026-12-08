/** Mirrors Tawzeef-Api/src/Tawzeef.Application/Features/Refunds/RefundDtos.cs (2026-12-08). */

export type AdKind = 'Job' | 'Commercial'

/** Full = the whole payment; Amount / Percent = part of it. */
export type RefundMode = 'Full' | 'Amount' | 'Percent'

export type AdRefund = {
  id: string
  amount: number
  currency: string
  percent: number | null
  refundedAt: string
  refundedByName: string | null
  /** Authenticated GET to the transfer image. */
  receiptUrl: string
}

export type RefundPayload = {
  mode: RefundMode
  value?: number
  file: File
}
