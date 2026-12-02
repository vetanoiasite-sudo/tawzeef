import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const jobSeekerExperiencesRoutes: AppRouteDef[] = [
  {
    path: '/my-experiences',
    Component: lazy(() => import('./pages/MyExperiencesPage')),
    access: { permission: 'jobseekerexperiences.view' },
    nav: { labelKey: 'jobSeekerExperiences:pageTitle' },
  },
]
