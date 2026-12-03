/** Mirrors backend/src/Tawzeef.Application/Features/OfficeUsers/OfficeUserProfileDtos.cs. */

export type OfficeUserRoleCode =
  | 'OfficeAdmin'
  | 'OfficeStaff'
  | 'Viewer'
  | 'FinanceAccounts'
  | 'RecruitmentOfficer'
  | 'SuperAdmin'

export type OfficeUserProfile = {
  userId: string
  fullName: string
  email: string
  role: OfficeUserRoleCode
  officeName: string | null
  hasPhoto: boolean
  /** Changes on every new upload (audit 🟡 2026-12-03) — re-fetch the photo when it changes. */
  photoVersion: string | null
}

export type UpdateOfficeUserProfilePayload = {
  fullName: string
}
