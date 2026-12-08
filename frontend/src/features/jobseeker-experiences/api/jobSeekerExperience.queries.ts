import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine(scope) }),
  })
}

export function useUpdateExperience() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.update,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine(scope) }),
  })
}

export function useDeleteExperience() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine(scope) }),
  })
}

/** The api + cache scope for whichever profile this part of the page works on (JobSeekerSubject). */
function useSubject() {
  const subject = useJobSeekerSubject()
  const api = useMemo(() => jobSeekerExperienceApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}
