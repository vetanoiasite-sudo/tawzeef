import { lazy } from 'react'

export { jobSeekerProfileRoutes } from './jobseeker-profile.routes'
export { DocumentUploadCard } from './components/DocumentUploadCard'
export { ReReviewNotice } from './components/ReReviewNotice'
export {
  JobSeekerBackgroundDetails,
  type JobSeekerBackground,
} from './components/JobSeekerBackgroundDetails'
export {
  useSubmitJobSeekerProfileForReview,
  useUpdateMyJobSeekerProfile,
  useUploadJobSeekerDocument,
  useUpdateDesiredCategory,
} from './api/jobSeekerProfile.queries'
export {
  ALL_DOCUMENT_TYPES,
  REQUIRED_DOCUMENT_TYPES,
  type JobSeekerDocument,
  type JobSeekerDocumentTypeCode,
  type UpdateJobSeekerProfilePayload,
  type UpdateDesiredCategoryPayload,
} from './types/jobSeekerProfile.types'

/** The same page, for office data entry to show inside a worker's page (JobSeekerSubject).
 * Lazy, so importing this feature doesn't pull the page into the caller's bundle. */
export const JobSeekerProfilePageLazy = lazy(() => import('./pages/JobSeekerProfilePage'))
