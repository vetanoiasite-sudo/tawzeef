import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const jobSeekerLanguagesRoutes: AppRouteDef[] = [
  {
    path: '/my-languages',
    Component: lazy(() => import('./pages/MyLanguagesPage')),
    access: { permission: 'jobseekerlanguages.view' },
    nav: { labelKey: 'jobSeekerLanguages:pageTitle' },
  },
]
