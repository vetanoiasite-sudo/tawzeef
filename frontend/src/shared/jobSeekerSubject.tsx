import { createContext, useContext, useMemo, type ReactNode } from 'react'

/**
 * Whose job-seeker profile the profile/languages/courses/experiences hooks and cards work on
 * (2026-12-08). By default the signed-in job seeker ("me"); office data entry wraps a worker's page
 * in <JobSeekerSubjectProvider workerId=…> so the very same forms and cards save to that worker
 * through /api/office/data-entry/workers/{id}/… — same validation, same database rows, no copy of
 * any form. keyScope keeps each subject's cached data apart.
 */
export type JobSeekerSubject = {
  /** Base for sub-resources: `${base}/languages`, `${base}/documents/{id}`, `${base}/photo`… */
  base: string
  /** GET/PUT of the profile itself. */
  profilePath: string
  keyScope: string
  /** Set when an office staff member is editing a worker. */
  workerId: string | null
}

export const SELF_SUBJECT: JobSeekerSubject = {
  base: '/api/jobseekers/me',
  profilePath: '/api/jobseekers/me',
  keyScope: 'me',
  workerId: null,
}

export function workerSubject(workerId: string): JobSeekerSubject {
  const base = `/api/office/data-entry/workers/${workerId}`
  return { base, profilePath: `${base}/profile`, keyScope: `worker:${workerId}`, workerId }
}

const JobSeekerSubjectContext = createContext<JobSeekerSubject>(SELF_SUBJECT)

export function JobSeekerSubjectProvider({ workerId, children }: { workerId: string; children: ReactNode }) {
  const subject = useMemo(() => workerSubject(workerId), [workerId])
  return <JobSeekerSubjectContext.Provider value={subject}>{children}</JobSeekerSubjectContext.Provider>
}

export function useJobSeekerSubject(): JobSeekerSubject {
  return useContext(JobSeekerSubjectContext)
}
