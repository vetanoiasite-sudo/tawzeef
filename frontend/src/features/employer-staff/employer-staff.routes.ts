import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const employerStaffRoutes: AppRouteDef[] = [
  {
    path: '/employer/staff',
    Component: lazy(() => import('./pages/EmployerStaffPage')),
    access: { permission: 'employers.managestaff' },
  },
]
