import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAccess } from '@/shared/auth/useAccess'

export function RequireAccess({
  permission,
  superAdminOnly = false,
  children,
}: {
  permission: string
  superAdminOnly?: boolean
  children: ReactNode
}) {
  const { hasPermission, isSuperAdmin } = useAccess()
  const allowed = superAdminOnly ? isSuperAdmin : hasPermission(permission)
  return allowed ? children : <Navigate to="/forbidden" replace />
}
