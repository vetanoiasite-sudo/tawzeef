import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { jobSeekerLanguageApi } from './jobSeekerLanguage.api'
import { jobSeekerLanguageKeys } from './jobSeekerLanguage.keys'

export function useMyLanguages() {
  return useQuery({
    queryKey: jobSeekerLanguageKeys.mine(),
    queryFn: jobSeekerLanguageApi.listMine,
  })
}

export function useCreateLanguage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobSeekerLanguageApi.create,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerLanguageKeys.mine() }),
  })
}

export function useDeleteLanguage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobSeekerLanguageApi.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerLanguageKeys.mine() }),
  })
}
