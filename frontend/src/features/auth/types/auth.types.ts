/** Mirrors backend/src/Tawzeef.Application/Features/Auth/AuthDtos.cs. */

export type RequestOtpPayload = {
  phoneNumber: string
  /** "Registration" | "StaffInvite" — omitted defaults to Registration on the backend. */
  purpose?: string
}

export type VerifyOtpPayload = {
  phoneNumber: string
  code: string
  purpose?: string
}

export type OtpVerifiedResult = {
  otpToken: string
}

export type RequestEmailOtpPayload = {
  email: string
  purpose?: string
}

// Confirmed 2026-12-02: lets the registration wizard check phone/email/national-ID uniqueness per
// step (e.g. right after PersonalDataStep, before advancing) instead of only at the final submit.
export type CheckRegistrationAvailabilityPayload = {
  email?: string
  mobileNumber?: string
  nationalId?: string
}

export type RegistrationAvailability = {
  emailTaken: boolean
  mobileNumberTaken: boolean
  nationalIdTaken: boolean
}

export type VerifyEmailOtpPayload = {
  email: string
  code: string
  purpose?: string
}

export type AcceptStaffInvitePayload = {
  inviteToken: string
  password: string
}

export type RegisterJobSeekerPayload = {
  fullName: string
  nationalId: string
  mobileNumber: string
  email: string
  otpToken: string
  password: string
  /** At least one, or allOffices — confirmed 2026-11-24 (OfficeMultiSelect's doc comment). */
  officeIds: string[]
  allOffices: boolean
  /** Must be true — backend rejects false (AuthDtos.cs RegisterJobSeekerDto.AcceptTerms's doc
   * comment). Added 2026-12-01. */
  acceptTerms: boolean
}

export type RegisterEmployerPayload = {
  representativeName: string
  mobileNumber: string
  email: string
  otpToken: string
  password: string
  legalName: string
  displayName: string
  /** 2026-12-03: decides the extra required documents. */
  businessType: 'Other' | 'Pharmacy' | 'Shop'
  website?: string
  hiringContactName: string
  hiringContactPhone: string
  hiringContactEmail?: string
  governorate: string
  city: string
  address: string
  businessActivity: string
  /** At least one, or allOffices — confirmed 2026-11-24 (same as RegisterJobSeekerPayload). */
  officeIds: string[]
  allOffices: boolean
  acceptTerms: boolean
}

/** A third-party advertiser account — no LegalName, no document/KYC step (AuthDtos.cs
 * RegisterAdvertiserDto's doc comment). */
export type RegisterAdvertiserPayload = {
  displayName: string
  representativeName?: string
  mobileNumber: string
  email: string
  otpToken: string
  password: string
  officeIds: string[]
  allOffices: boolean
  acceptTerms: boolean
}

export type LoginPayload = {
  identifier: string
  password: string
}

/** The forgot-password flow's last step — otpToken comes from VerifyEmailOtpPayload's result,
 * requested/verified with purpose "PasswordReset" (ResetPasswordDto's doc comment). */
export type ResetPasswordPayload = {
  email: string
  otpToken: string
  newPassword: string
}

/** "SuperAdmin" | "OfficeAdmin" | "OfficeStaff" | "JobSeeker" | "Employer" | "Advertiser". */
export type AuthResult = {
  userId: string
  fullName: string
  jobSeekerProfileId: string | null
  employerId: string | null
  /** false for a company staff member (2026-12-08). */
  isEmployerOwner: boolean
  advertiserId: string | null
  role: string
  officeId: string | null
  permissionCodes: string[]
  accessToken: string
  expiresAt: string
}

/** The public registration dropdown — API_DOCUMENTATION.md §3.2. */
export type PublicOffice = {
  id: string
  name: string
  city: string | null
  /** A relative API path (e.g. /api/offices/{id}/logo) — null when no logo was uploaded yet. */
  logoUrl: string | null
}
