export { jobSeekerProfileRoutes } from './jobseeker-profile.routes'
export { DocumentUploadCard } from './components/DocumentUploadCard'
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
