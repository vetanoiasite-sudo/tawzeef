/** Mirrors Tawzeef-Api/src/Tawzeef.Application/Features/EmployerStaff/EmployerStaffDtos.cs (2026-12-08). */

export type EmployerStaffStatus = 'Active' | 'Revoked' | 'Invited'

export type EmployerStaffMember = {
  /** Member id, or the invite's id while it's pending. */
  id: string
  fullName: string
  email: string
  status: EmployerStaffStatus
  joinedAt: string | null
  inviteExpiresAt: string | null
}

export type EmployerStaffList = {
  members: EmployerStaffMember[]
  maxStaff: number
  usedSeats: number
  canInvite: boolean
  cannotInviteReason: string | null
}

export type EmployerActivity = {
  action: string
  byName: string | null
  byOwner: boolean
  relatedType: string | null
  relatedId: string | null
  at: string
}
