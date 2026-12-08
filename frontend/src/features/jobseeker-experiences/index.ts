import { lazy } from 'react'

export { jobSeekerExperiencesRoutes } from './jobseeker-experiences.routes'
export { ExperienceForm } from './components/ExperienceForm'
export { useCreateExperience } from './api/jobSeekerExperience.queries'
export type { CreateJobSeekerExperienceFormValues } from './schemas/jobSeekerExperience.schema'
export { createJobSeekerExperienceSchema, toExperiencePayload } from './schemas/jobSeekerExperience.schema'
export { formatExperienceRange } from './components/ExperienceCard'
export type { JobSeekerExperience } from './types/jobSeekerExperience.types'

/** The same page, for office data entry to show inside a worker's page (JobSeekerSubject).
 * Lazy, so importing this feature doesn't pull the page into the caller's bundle. */
export const MyExperiencesPageLazy = lazy(() => import('./pages/MyExperiencesPage'))
