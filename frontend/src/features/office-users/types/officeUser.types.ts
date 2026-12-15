/** Mirrors Tawzeef-Api/src/Tawzeef.Application/Features/OfficeUsers/OfficeUserDtos.cs.
 * 2026-12-08: مدير الخدمة (OfficeAdmin) holds everything; every other member (OfficeStaff) holds
 * role templates + individual extra permissions. The old Viewer/FinanceAccounts/RecruitmentOfficer
 * roles were migrated to templates. */

export type OfficeUserRoleCode = 'OfficeAdmin' | 'OfficeStaff'
export type MembershipStatusCode = 'Invited' | 'Active' | 'Revoked'

export type OfficeUser = {
  membershipId: string
  userId: string
  fullName: string
  email: string
  mobileNumber: string
  role: OfficeUserRoleCode
  membershipStatus: MembershipStatusCode
  templateCodes: string[]
  /** Individual extras only. */
  permissionCodes: string[]
  /** Templates + extras + universal — what this person can actually do. */
  effectivePermissionCodes: string[]
  /** Whether the signed-in user may change this member's permissions or deactivate them. */
  canManage: boolean
}

export type InviteOfficeUserPayload = {
  fullName: string
  email: string
  role: OfficeUserRoleCode
  templateCodes: string[]
  permissionCodes: string[]
  /** Only read for a SuperAdmin caller inviting the first مدير الخدمة into an office. */
  officeId?: string
}

export type OfficeRoleTemplate = {
  code: string
  name: string
  duties: string
  permissionCodes: string[]
}

export type OfficePermissionLabel = {
  code: string
  group: string
  label: string
}

export type OfficePermissionCatalogue = {
  templates: OfficeRoleTemplate[]
  permissions: OfficePermissionLabel[]
  /** Templates only مدير الخدمة may hand out. */
  managerOnlyTemplateCodes: string[]
  /** Permission codes only مدير الخدمة may hand out as extras. */
  managerOnlyPermissionCodes: string[]
}

export type MyOfficePermissions = {
  role: string
  isFullAccess: boolean
  templates: OfficeRoleTemplate[]
  permissions: OfficePermissionLabel[]
  permissionCodes: string[]
}

/** "دعوات مستنية" (2026-12-15): an invite sent but not accepted yet. */
export type OfficeStaffInvite = {
  id: string
  fullName: string
  email: string
  role: string
  templateNames: string[]
  sentAt: string
  expiresAt: string
  isExpired: boolean
  canManage: boolean
}
