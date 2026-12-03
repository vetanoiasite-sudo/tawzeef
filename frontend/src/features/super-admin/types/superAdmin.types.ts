/** Mirrors backend/src/Tawzeef.Application/Features/Offices/OfficeDtos.cs. */

export type OfficeStatusCode = 'Active' | 'Inactive'

export type Office = {
  id: string
  name: string
  arName: string | null
  code: string
  address: string | null
  governorate: string | null
  city: string | null
  phone: string | null
  email: string | null
  /** The office's own payment-inquiry number (set by the office on its profile page). */
  paymentContactPhone: string | null
  status: OfficeStatusCode
  /** A relative API path (e.g. /api/offices/{id}/logo) — null when no logo was uploaded yet.
   * The endpoint it points to is public (AllowAnonymous), same as an employer's logo. */
  logoUrl: string | null
}

export type CreateOfficePayload = {
  name: string
  arName?: string
  code: string
  address?: string
  governorate?: string
  city?: string
  phone?: string
  email?: string
}

export type UpdateOfficePayload = {
  name: string
  arName?: string
  address?: string
  governorate?: string
  city?: string
  phone?: string
  email?: string
  /** PUT is a full replace — carried through unchanged so a SuperAdmin edit doesn't wipe the
   * number the office set for itself (confirmed bug 2026-12-03). */
  paymentContactPhone?: string
}

export type OfficePlatformStats = {
  totalOfficesCount: number
  activeOfficesCount: number
  inactiveOfficesCount: number
}
