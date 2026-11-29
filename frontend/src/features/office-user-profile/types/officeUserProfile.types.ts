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
}

export type UpdateOfficeUserProfilePayload = {
  fullName: string
}
