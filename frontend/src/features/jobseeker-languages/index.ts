import { lazy } from 'react'

export { jobSeekerLanguagesRoutes } from './jobseeker-languages.routes'
export { LanguageForm } from './components/LanguageForm'
export { useCreateLanguage } from './api/jobSeekerLanguage.queries'
export { languageDisplayName } from './utils/languageDisplayName'
export type { CreateJobSeekerLanguageFormValues } from './schemas/jobSeekerLanguage.schema'
export { createJobSeekerLanguageSchema } from './schemas/jobSeekerLanguage.schema'
export type { JobSeekerLanguage } from './types/jobSeekerLanguage.types'

/** The same page, for office data entry to show inside a worker's page (JobSeekerSubject).
 * Lazy, so importing this feature doesn't pull the page into the caller's bundle. */
export const MyLanguagesPageLazy = lazy(() => import('./pages/MyLanguagesPage'))
