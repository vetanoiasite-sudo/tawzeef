import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerCourseKeys.mine(scope) }),
  })
}

export function useUpdateCourse() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.update,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerCourseKeys.mine(scope) }),
  })
}

export function useDeleteCourse() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerCourseKeys.mine(scope) }),
  })
}

export function useUploadCourseCertificate() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.uploadCertificate,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerCourseKeys.mine(scope) }),
  })
}

/** The api + cache scope for whichever profile this part of the page works on (JobSeekerSubject). */
function useSubject() {
  const subject = useJobSeekerSubject()
  const api = useMemo(() => jobSeekerCourseApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}
