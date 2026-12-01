import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAccess } from '@/shared/auth/useAccess'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAccess()

  // Confirmed 2026-11-30: login always lands on the role's own first screen (LoginPage.tsx), never
  // back on whatever page triggered this redirect — so there's no point carrying one.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}
