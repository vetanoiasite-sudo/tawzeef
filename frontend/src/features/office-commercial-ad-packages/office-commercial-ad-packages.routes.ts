import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const officeCommercialAdPackagesRoutes: AppRouteDef[] = [
  {
    path: '/office/commercial-ad-packages',
    Component: lazy(() => import('./pages/CommercialAdPackagesManagementPage')),
    access: { permission: 'commercialadpackages.manage' },
    nav: { labelKey: 'officeCommercialAdPackages:pageTitle' },
  },
]
