/** Mirrors backend/src/Tawzeef.Application/Features/CommercialAdPackages/CommercialAdPackageDtos.cs. */

import type { CommercialAdPlacement } from '@/features/commercial-ads'

export type CommercialAdPackage = {
  id: string
  name: string
  level: number
  price: number
  currency: string
  durationDays: number
  isActive: boolean
  /** Which of the 3 placements this level unlocks — computed by the backend
   * (CommercialAdPlacementRules), never re-derived here. */
  placements: CommercialAdPlacement[]
}

/** Confirmed 2026-12-06: name, level (placements) and currency are fixed — price and duration only. */
export type CommercialAdPackagePayload = {
  price: number
  durationDays: number
}
