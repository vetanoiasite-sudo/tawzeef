import { useSessionStore } from './sessionStore'

// Mirrors backend/src/Tawzeef.Infrastructure/Authorization/PermissionChecker.cs's
// JobSeekerOwnPermissions — granted by holding the JobSeeker role itself, not a staff grant
// (RBAC_PERMISSIONS.md §2/§3). Keep the two lists in sync.
const JOB_SEEKER_OWN_PERMISSIONS = [
  'jobseekers.viewown',
  'jobseekers.editown',
  'jobseekers.uploaddocuments',
  'jobseekers.submit',
  'jobapplications.create',
  'jobapplications.viewown',
  'jobapplications.withdraw',
  'interviews.view',
  'jobseekercourses.view',
  'jobseekercourses.create',
  'jobseekercourses.edit',
  'jobseekercourses.delete',
  'jobseekerlanguages.view',
  'jobseekerlanguages.create',
  'jobseekerlanguages.edit',
  'jobseekerlanguages.delete',
  'jobseekerexperiences.view',
  'jobseekerexperiences.create',
  'jobseekerexperiences.edit',
  'jobseekerexperiences.delete',
]

// Mirrors PermissionChecker's EmployerOwnPermissions.
const EMPLOYER_OWN_PERMISSIONS = [
  'employers.viewown',
  'employers.editown',
  'employers.uploaddocuments',
  'employers.submit',
  'employers.viewoffices',
  'employers.managestaff',
  'jobadvertisements.view',
  'jobadvertisements.create',
  'jobadvertisements.edit',
  'jobadvertisements.submit',
  'jobadvertisements.renew',
  'jobadvertisements.close',
  'jobapplications.view',
  'jobapplications.updateoutcome',
  'interviews.view',
  'interviews.schedule',
  'interviews.edit',
  'interviewreports.create',
  'interviewreports.view',
  'hiringfollowupreports.view',
  'applicantevaluationreports.create',
  'applicantevaluationreports.view',
  'hiringfollowupreports.respondemployer',
]

// 2026-12-08: what only the company owner holds — a company staff member (role "Employer",
// isEmployerOwner false) gets EMPLOYER_OWN_PERMISSIONS minus these. Mirrors PermissionChecker's
// EmployerOwnerOnlyPermissions.
const EMPLOYER_OWNER_ONLY_PERMISSIONS = [
  'employers.viewown',
  'employers.editown',
  'employers.uploaddocuments',
  'employers.submit',
  'employers.managestaff',
]

// Mirrors PermissionChecker's AdvertiserOwnPermissions.
const ADVERTISER_OWN_PERMISSIONS = [
  'commercialads.view',
  'commercialads.create',
  'commercialads.editown',
  'commercialads.submit',
]

// Mirrors PermissionChecker's SharedOwnPermissions — granted to either a JobSeeker or an
// Employer simply by holding that role.
const SHARED_OWN_PERMISSIONS = [
  'complaints.create',
  'complaints.viewown',
  'suggestions.create',
  'suggestions.viewown',
  'notifications.viewown',
]

/**
 * Element-level gating uses this (or <Can>), never a raw role-name comparison
 * (PROJECT_ARCHITECTURE_FRONTEND.md §13.3). This is a UX layer only — the backend's
 * PermissionAuthorizationFilter is the actual enforcement (RBAC_PERMISSIONS.md §8).
 */
export function useAccess() {
  const user = useSessionStore((s) => s.user)

  function hasPermission(permissionCode: string): boolean {
    if (!user) return false
    if (user.isSuperAdmin) return true
    if (user.role === 'JobSeeker' && JOB_SEEKER_OWN_PERMISSIONS.includes(permissionCode))
      return true
    if (user.role === 'Employer' && EMPLOYER_OWN_PERMISSIONS.includes(permissionCode))
      return user.isEmployerOwner !== false || !EMPLOYER_OWNER_ONLY_PERMISSIONS.includes(permissionCode)
    if (user.role === 'Advertiser' && ADVERTISER_OWN_PERMISSIONS.includes(permissionCode))
      return true
    if (
      (user.role === 'JobSeeker' || user.role === 'Employer') &&
      SHARED_OWN_PERMISSIONS.includes(permissionCode)
    )
      return true
    // Confirmed 2026-12-03 (audit 🟡 option A): advertisers get notifications only — no complaints
    // or suggestions. Mirrors PermissionChecker's AdvertiserSharedPermissions.
    if (user.role === 'Advertiser' && permissionCode === 'notifications.viewown') return true
    return user.permissions.includes(permissionCode)
  }

  return {
    isAuthenticated: user !== null,
    isSuperAdmin: user?.isSuperAdmin ?? false,
    hasPermission,
  }
}
