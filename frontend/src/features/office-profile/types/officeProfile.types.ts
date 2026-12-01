/** Mirrors backend/src/Tawzeef.Application/Features/Offices/OfficeDtos.cs's OfficeDto. */

export type OfficeProfile = {
  id: string
  name: string
  arName: string | null
  code: string
  address: string | null
  governorate: string | null
  city: string | null
  phone: string | null
  email: string | null
  /** A number specifically for ad-payment inquiries, separate from the general `phone` above
   * (front desk vs. accounts) — shown to the employer/advertiser once their ad is approved and
   * awaiting payment, both in the approval notification and on the ad's own detail page. */
  paymentContactPhone: string | null
  status: 'Active' | 'Inactive'
  logoUrl: string | null
}

export type UpdateOfficeProfilePayload = {
  name: string
  arName?: string
  address?: string
  governorate?: string
  city?: string
  phone?: string
  email?: string
  paymentContactPhone?: string
}
