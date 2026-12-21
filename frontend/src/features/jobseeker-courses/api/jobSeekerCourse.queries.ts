import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { jobSeekerCourseApiFor } from './jobSeekerCourse.api'
import { jobSeekerCourseKeys } from './jobSeekerCourse.keys'

export function useMyCourses() {
  const { api, scope } = useSubject()
  return useQuery({
    queryKey: jobSeekerCourseKeys.mine(scope),
    queryFn: api.listMine,
  })
}

export function useCreateCourse() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.create,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useUpdateCourse() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.update,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useDeleteCourse() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.remove,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useUploadCourseCertificate() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.uploadCertificate,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

/** The api + cache scope for whichever profile this part of the page works on (JobSeekerSubject). */
function useSubject() {
  const subject = useJobSeekerSubject()
  const api = useMemo(() => jobSeekerCourseApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}

/** The list itself, and the profile page that shows it too (GET /me carries the lists —
 * jobSeekerProfileKeys.myProfile; not imported to keep the features independent). */
function invalidateMineAndProfile(queryClient: QueryClient, scope: string) {
  void queryClient.invalidateQueries({ queryKey: jobSeekerCourseKeys.mine(scope) })
  void queryClient.invalidateQueries({ queryKey: ['jobSeekerProfile', scope], exact: true })
}
