import { useEffect } from 'react'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { useMyOfficePermissions } from '../api/officeUser.queries'

/** Keeps a signed-in office member's permission codes current (2026-12-08): they used to be fixed
 * at login, so a role change only showed after signing out and in. Renders nothing — mounted once
 * in AppLayout; re-checks on load and whenever the window regains focus. */
export function OfficePermissionsSync() {
  const user = useSessionStore((s) => s.user)
  const isOfficeMember = !!user?.officeId && !user.isSuperAdmin
  const { data } = useMyOfficePermissions(isOfficeMember)

  useEffect(() => {
    if (!data || !user) return
    const current = [...user.permissions].sort().join(',')
    const fresh = [...data.permissionCodes].sort().join(',')
    if (current === fresh) return
    const { accessToken, expiresAt, setSession } = useSessionStore.getState()
    if (accessToken && expiresAt) setSession(accessToken, { ...user, permissions: data.permissionCodes }, expiresAt)
  }, [data, user])

  return null
}
