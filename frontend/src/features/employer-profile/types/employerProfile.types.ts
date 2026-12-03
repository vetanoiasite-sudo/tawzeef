/** Mirrors backend/src/Tawzeef.Application/Features/Employers/EmployerProfileDtos.cs. */

export type EmployerDocumentTypeCode =
  | 'CommercialRegister'
  | 'TaxCard'
  | 'OwnerNationalId'
  | 'PharmacyLicense'
  | 'ShopLeaseContract'
  | 'ShopLicense'

/** Confirmed 2026-12-03 (product owner): decides the extra required documents. */
export type EmployerBusinessTypeCode = 'Other' | 'Pharmacy' | 'Shop'
export const EMPLOYER_BUSINESS_TYPES: EmployerBusinessTypeCode[] = ['Pharmacy', 'Shop', 'Other']

export type DocumentReviewStatusCode = 'Pending' | 'Approved' | 'Rejected'

export type EmployerVerificationStatusCode =
  'Draft' | 'Submitted' | 'UnderReview' | 'Approved' | 'Rejected' | 'Suspended'

export type EmployerCooperationStatusCode = 'Active' | 'Stopped'

export type EmployerDocument = {
  id: string
  documentType: EmployerDocumentTypeCode
  originalFileName: string
  reviewStatus: DocumentReviewStatusCode
  rejectionReason: string | null
  uploadedAt: string
}

/** One office's own status for this employer — an employer may now submit to several (confirmed
 * 2026-11-24). "NotSubmitted" is a pseudo-status: no application row for that office yet. Always
 * null on EmployerProfile.officeApplication (self-view has no single office) — the full per-office
 * list is GET /api/employers/me/offices instead (useMyEmployerOffices). */
export type EmployerOfficeStatus = {
  officeId: string
  officeName: string
  city: string | null
  verificationStatus: EmployerVerificationStatusCode | 'NotSubmitted'
  rejectionReason: string | null
  cooperationStatus: EmployerCooperationStatusCode
  cooperationStoppedReason: string | null
  cooperationStoppedAt: string | null
}

export type EmployerProfile = {
  id: string
  legalName: string
  displayName: string
  businessActivity: string | null
  address: string | null
  governorate: string | null
  city: string | null
  companyEmail: string | null
  companyPhone: string | null
  representativeName: string | null
  representativeRole: string | null
  businessType: EmployerBusinessTypeCode
  website: string | null
  hiringContactName: string | null
  hiringContactPhone: string | null
  hiringContactEmail: string | null
  /** Server-driven: the documents this employer must have for its business type. */
  requiredDocumentTypes: EmployerDocumentTypeCode[]
  logoUrl: string | null
  officeApplication: EmployerOfficeStatus | null
  documents: EmployerDocument[]
}

export type SubmitEmployerOfficesPayload = {
  officeIds: string[]
  allOffices: boolean
}

export type UpdateEmployerProfilePayload = {
  businessActivity?: string
  address?: string
  governorate?: string
  city?: string
  companyEmail?: string
  companyPhone?: string
  representativeName?: string
  representativeRole?: string
  businessType?: EmployerBusinessTypeCode
  website?: string
  hiringContactName?: string
  hiringContactPhone?: string
  hiringContactEmail?: string
}

/** Mirrors backend EmployerRequiredDocuments.For — used only during registration, before a
 * profile (and its server-driven requiredDocumentTypes) exists. */
export function requiredDocumentTypesFor(businessType: EmployerBusinessTypeCode): EmployerDocumentTypeCode[] {
  const base: EmployerDocumentTypeCode[] = ['CommercialRegister', 'TaxCard', 'OwnerNationalId']
  if (businessType === 'Pharmacy') return [...base, 'PharmacyLicense']
  if (businessType === 'Shop') return [...base, 'ShopLeaseContract', 'ShopLicense']
  return base
}
