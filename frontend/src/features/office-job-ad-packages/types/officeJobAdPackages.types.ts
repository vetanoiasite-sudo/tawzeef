/** Mirrors backend/src/Tawzeef.Application/Features/JobAdvertisementPackages/JobAdvertisementPackageDtos.cs. */

export type JobAdvertisementPackage = {
  id: string
  name: string
  level: number
  price: number
  currency: string
  /** Null means unlimited. */
  cvViewLimit: number | null
  durationDays: number
  isActive: boolean
}

/** Confirmed 2026-12-06: name, level and currency are fixed — the office edits these only. */
export type JobAdvertisementPackagePayload = {
  price: number
  cvViewLimit: number | null
  durationDays: number
}

/** 2026-12-09: the price of one extra CV a company can buy for a paid ad (null = not sold). */
export type ExtraCvPrice = {
  extraCvPrice: number | null
  currency: string
}
