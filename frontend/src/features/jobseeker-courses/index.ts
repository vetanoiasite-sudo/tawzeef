import { lazy } from 'react'

export { jobSeekerCoursesRoutes } from './jobseeker-courses.routes'
export { CourseForm } from './components/CourseForm'
export { useCreateCourse, useUploadCourseCertificate } from './api/jobSeekerCourse.queries'
export type { CreateJobSeekerCourseFormValues } from './schemas/jobSeekerCourse.schema'
export { createJobSeekerCourseSchema } from './schemas/jobSeekerCourse.schema'
export type { JobSeekerCourse } from './types/jobSeekerCourse.types'

/** The same page, for office data entry to show inside a worker's page (JobSeekerSubject).
 * Lazy, so importing this feature doesn't pull the page into the caller's bundle. */
export const MyCoursesPageLazy = lazy(() => import('./pages/MyCoursesPage'))
