/** Mirrors backend/src/Tawzeef.Application/Features/JobSeekers/JobSeekerCourseDtos.cs. */

export type JobSeekerCourseKindCode = 'Training' | 'Certificate'

export type JobSeekerCourse = {
  id: string
  title: string
  institution: string
  whatLearned: string | null
  kind: JobSeekerCourseKindCode
  /** Only meaningful when kind is 'Training'. */
  achievedMonth: number | null
  achievedYear: number | null
  /** Only meaningful when kind is 'Certificate'. */
  grade: string | null
  hasCertificate: boolean
  certificateFileName: string | null
  creationDate: string
}

export type CreateJobSeekerCoursePayload = {
  title: string
  institution: string
  whatLearned?: string
  kind: JobSeekerCourseKindCode
  achievedMonth?: number
  achievedYear?: number
  grade?: string
}

export type UpdateJobSeekerCoursePayload = CreateJobSeekerCoursePayload
