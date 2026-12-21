import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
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
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useUpdateLanguage() {
  const { api, scope } = useSubject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.update,
    onSuccess: () => invalidateMineAndProfile(queryClient, scope),
  })
}

export function useDeleteLanguage() {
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
  const api = useMemo(() => jobSeekerLanguageApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}

/** The list itself, and the profile page that shows it too (GET /me carries the lists —
 * jobSeekerProfileKeys.myProfile; not imported to keep the features independent). */
function invalidateMineAndProfile(queryClient: QueryClient, scope: string) {
  void queryClient.invalidateQueries({ queryKey: jobSeekerLanguageKeys.mine(scope) })
  void queryClient.invalidateQueries({ queryKey: ['jobSeekerProfile', scope], exact: true })
}
