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

export type CommercialAdPackagePayload = {
  name: string
  level: number
  price: number
  currency: string
  durationDays: number
}
