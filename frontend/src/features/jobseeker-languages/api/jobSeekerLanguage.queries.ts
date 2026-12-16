import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { jobSeekerLanguageApiFor } from './jobSeekerLanguage.api'
import { jobSeekerLanguageKeys } from './jobSeekerLanguage.keys'

export function useMyLanguages() {
  const { api, scope } = useSubject()
  return useQuery({
    queryKey: jobSeekerLanguageKeys.mine(scope),
    queryFn: api.listMine,
  })
}

export function useCreateLanguage() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.create,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerLanguageKeys.mine(scope) }),
  })
}

export function useUpdateLanguage() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.update,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerLanguageKeys.mine(scope) }),
  })
}

export function useDeleteLanguage() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerLanguageKeys.mine(scope) }),
  })
}

/** The api + cache scope for whichever profile this part of the page works on (JobSeekerSubject). */
function useSubject() {
  const subject = useJobSeekerSubject()
  const api = useMemo(() => jobSeekerLanguageApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}
