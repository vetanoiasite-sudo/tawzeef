import { httpClient } from '@/shared/api/httpClient'
import { SELF_SUBJECT, type JobSeekerSubject } from '@/shared/jobSeekerSubject'
import type {
  CreateJobSeekerCoursePayload,
  JobSeekerCourse,
  UpdateJobSeekerCoursePayload,
} from '../types/jobSeekerCourse.types'

/** The job seeker's own endpoints — or a data-entry worker's (JobSeekerSubject). */
export function jobSeekerCourseApiFor(subject: JobSeekerSubject) {
  return {
    listMine: () => httpClient.get<JobSeekerCourse[]>(`${subject.base}/courses`),
    create: (payload: CreateJobSeekerCoursePayload) =>
      httpClient.post<JobSeekerCourse>(`${subject.base}/courses`, payload),
    update: ({ id, payload }: { id: string; payload: UpdateJobSeekerCoursePayload }) =>
      httpClient.put<JobSeekerCourse>(`${subject.base}/courses/${id}`, payload),
    remove: (id: string) => httpClient.delete<void>(`${subject.base}/courses/${id}`),
    uploadCertificate: ({ id, file }: { id: string; file: File }) => {
      const form = new FormData()
      form.append('File', file)
      return httpClient.post<JobSeekerCourse>(`${subject.base}/courses/${id}/certificate`, form)
    },
    getCertificate: (id: string) => httpClient.getBlob(`${subject.base}/courses/${id}/certificate`),
  }
}

export const jobSeekerCourseApi = jobSeekerCourseApiFor(SELF_SUBJECT)
