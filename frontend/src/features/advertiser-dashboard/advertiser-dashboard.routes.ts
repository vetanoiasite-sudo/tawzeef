import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const advertiserDashboardRoutes: AppRouteDef[] = [
  {
    path: '/advertiser/dashboard',
    Component: lazy(() => import('./pages/AdvertiserDashboardPage')),
    access: { permission: 'commercialads.view' },
  },
  {
    path: '/advertiser/commercial-ads/new',
    Component: lazy(() => import('./pages/CommercialAdCreatePage')),
    access: { permission: 'commercialads.create' },
  },
  {
    path: '/advertiser/commercial-ads/:id',
    Component: lazy(() => import('./pages/CommercialAdDetailPage')),
    access: { permission: 'commercialads.view' },
  },
]
