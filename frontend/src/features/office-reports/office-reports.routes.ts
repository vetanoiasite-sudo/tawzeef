import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'

/** 2026-12-10 (product owner): the office's period report as Excel — مدير الخدمة and أبونا. */
export const officeReportsRoutes: AppRouteDef[] = [
  {
    path: '/office/reports',
    Component: lazy(() => import('./pages/OfficeReportsPage')),
    access: { permission: 'reports.view' },
  },
]
