import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { jobSeekerExperienceApiFor } from './jobSeekerExperience.api'
import { jobSeekerExperienceKeys } from './jobSeekerExperience.keys'

export function useMyExperiences() {
  const { api, scope } = useSubject()
  return useQuery({
    queryKey: jobSeekerExperienceKeys.mine(scope),
    queryFn: api.listMine,
  })
}

export function useCreateExperience() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.create,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useUpdateExperience() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.update,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useDeleteExperience() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.remove,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

/** The api + cache scope for whichever profile this part of the page works on (JobSeekerSubject). */
function useSubject() {
  const subject = useJobSeekerSubject()
  const api = useMemo(() => jobSeekerExperienceApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}

/** The list itself, and the profile page that shows it too (GET /me carries the lists —
 * jobSeekerProfileKeys.myProfile; not imported to keep the features independent). */
function invalidateMineAndProfile(queryClient: QueryClient, scope: string) {
  void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine(scope) })
  void queryClient.invalidateQueries({ queryKey: ['jobSeekerProfile', scope], exact: true })
}
