import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const officeCommercialAdsReviewRoutes: AppRouteDef[] = [
  {
    path: '/office/commercial-ads',
    Component: lazy(() => import('./pages/ReviewQueuePage')),
    access: { permission: 'commercialads.review' },
    nav: { labelKey: 'officeCommercialAdsReview:queueTitle' },
  },
  {
    path: '/office/commercial-ads/:id',
    Component: lazy(() => import('./pages/ReviewDetailPage')),
    access: { permission: 'commercialads.review' },
  },
]
