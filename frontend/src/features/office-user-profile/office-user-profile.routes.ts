import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const officeUserProfileRoutes: AppRouteDef[] = [
  {
    path: '/office/my-profile',
    Component: lazy(() => import('./pages/MyOfficeProfilePage')),
    access: { permission: 'officeuserprofile.view' },
    nav: { labelKey: 'officeUserProfile:pageTitle' },
  },
]
