import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const authRoutes: AppRouteDef[] = [
  {
    path: '/register/job-seeker',
    Component: lazy(() => import('./pages/RegisterJobSeekerPage')),
    access: { public: true },
  },
  {
    path: '/register/employer',
    Component: lazy(() => import('./pages/RegisterEmployerPage')),
    access: { public: true },
  },
  {
    path: '/register/advertiser',
    Component: lazy(() => import('./pages/RegisterAdvertiserPage')),
    access: { public: true },
  },
  {
    path: '/login',
    Component: lazy(() => import('./pages/LoginPage')),
    access: { public: true },
  },
  {
    path: '/forgot-password',
    Component: lazy(() => import('./pages/ForgotPasswordPage')),
    access: { public: true },
  },
  {
    path: '/accept-invite',
    Component: lazy(() => import('./pages/AcceptStaffInvitePage')),
    access: { public: true },
  },
  {
    path: '/accept-employer-invite',
    Component: lazy(() => import('./pages/AcceptStaffInvitePage').then((m) => ({ default: m.AcceptEmployerInvitePage }))),
    access: { public: true },
  },
  {
    path: '/terms',
    Component: lazy(() => import('./pages/TermsPage')),
    access: { public: true },
  },
]
