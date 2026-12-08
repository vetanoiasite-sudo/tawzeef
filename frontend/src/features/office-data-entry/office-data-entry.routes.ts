import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const officeDataEntryRoutes: AppRouteDef[] = [
  {
    path: '/office/data-entry',
    Component: lazy(() => import('./pages/DataEntryWorkersPage')),
    access: { permission: 'dataentry.view' },
  },
  {
    path: '/office/data-entry/new',
    Component: lazy(() => import('./pages/NewWorkerPage')),
    access: { permission: 'dataentry.create' },
  },
  {
    path: '/office/data-entry/workers/:id',
    Component: lazy(() => import('./pages/WorkerPage')),
    access: { permission: 'dataentry.view' },
  },
]
