/** Mirrors backend/src/Tawzeef.Application/Features/Employers/EmployerReviewDtos.cs. */

export type EmployerVerificationStatusCode =
  'Draft' | 'Submitted' | 'UnderReview' | 'Approved' | 'Rejected' | 'Suspended'

export type EmployerCooperationStatusCode = 'Active' | 'Stopped'

export type DocumentReviewStatusCode = 'Pending' | 'Approved' | 'Rejected'

export type EmployerDocumentTypeCode =
  | 'CommercialRegister'
  | 'TaxCard'
  | 'OwnerNationalId'
  | 'PharmacyLicense'
  | 'ShopLeaseContract'
  | 'ShopLicense'

/** 2026-12-03: decides the extra required documents. */
export type EmployerBusinessTypeCode = 'Other' | 'Pharmacy' | 'Shop'
export const EMPLOYER_BUSINESS_TYPES: EmployerBusinessTypeCode[] = ['Pharmacy', 'Shop', 'Other']

export type OfficeEmployerListItem = {
  id: string
  legalName: string
  displayName: string
  city: string | null
  verificationStatus: EmployerVerificationStatusCode
  cooperationStatus: EmployerCooperationStatusCode
  lastUpdatedAt: string
  validComplaintCount: number
}

export type OfficeEmployerDocument = {
  id: string
  documentType: EmployerDocumentTypeCode
  originalFileName: string
  reviewStatus: DocumentReviewStatusCode
  rejectionReason: string | null
  uploadedAt: string
}

/** This office's own application row for the employer being viewed — never null for an employer
 * the office review queue can even reach (the access check itself requires one to exist). */
export type OfficeEmployerApplication = {
  officeId: string
  officeName: string
  city: string | null
  verificationStatus: EmployerVerificationStatusCode
  rejectionReason: string | null
  cooperationStatus: EmployerCooperationStatusCode
  cooperationStoppedReason: string | null
  cooperationStoppedAt: string | null
}

export type OfficeEmployerDetail = {
  id: string
  /** 2026-12-16: required company data still empty — the office can't approve until it's filled. */
  missingRequiredFields?: string[]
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
  /** 2026-12-15 (E2E): the mobile typed at sign-up — office detail only. */
  representativeMobile?: string | null
  businessType: EmployerBusinessTypeCode
  website: string | null
  hiringContactName: string | null
  hiringContactPhone: string | null
  hiringContactEmail: string | null
  /** Server-driven: the documents required for this employer's business type. */
  requiredDocumentTypes: EmployerDocumentTypeCode[]
  validComplaintCount: number
  officeApplication: OfficeEmployerApplication
  documents: OfficeEmployerDocument[]
}

/** Mirrors backend's UpdateEmployerProfileDto (same shape the employer's own profile form posts)
 * — office-side correction of a typo, never resets VerificationStatus. */
export type UpdateEmployerPayload = {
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

export type ReviewQueueFilter = {
  /** 2026-12-15: the list's search box (backend OfficeListSearch). */
  search?: string
  verificationStatus?: EmployerVerificationStatusCode
  pageIndex: number
  pageSize: number
}
