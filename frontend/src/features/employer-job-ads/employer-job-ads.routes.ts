import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const employerJobAdsRoutes: AppRouteDef[] = [
  {
    path: '/employer/job-advertisements',
    Component: lazy(() => import('./pages/MyJobAdsPage')),
    access: { permission: 'jobadvertisements.view' },
    nav: { labelKey: 'employerJobAds:pageTitle' },
  },
  {
    path: '/employer/job-advertisements/new',
    Component: lazy(() => import('./pages/JobAdCreatePage')),
    access: { permission: 'jobadvertisements.create' },
  },
  {
    path: '/employer/job-advertisements/:id',
    Component: lazy(() => import('./pages/JobAdDetailPage')),
    access: { permission: 'jobadvertisements.view' },
  },
  {
    path: '/employer/job-advertisements/:id/applicants',
    Component: lazy(() => import('./pages/JobAdApplicantsPage')),
    access: { permission: 'jobapplications.view' },
  },
  {
    path: '/employer/job-advertisements/:adId/applicants/:applicationId',
    Component: lazy(() => import('./pages/ApplicantProfilePage')),
    access: { permission: 'jobapplications.view' },
  },
  // 2026-12-09: the one applicant page (profile + steps) — notifications and the list link here.
  {
    path: '/employer/applications/:id',
    Component: lazy(() => import('./pages/ApplicantProfilePage')),
    access: { permission: 'jobapplications.view' },
  },
]
