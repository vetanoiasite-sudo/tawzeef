import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { jobSeekerExperienceApi } from './jobSeekerExperience.api'
import { jobSeekerExperienceKeys } from './jobSeekerExperience.keys'

export function useMyExperiences() {
  return useQuery({
    queryKey: jobSeekerExperienceKeys.mine(),
    queryFn: jobSeekerExperienceApi.listMine,
  })
}

export function useCreateExperience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobSeekerExperienceApi.create,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine() }),
  })
}

export function useUpdateExperience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobSeekerExperienceApi.update,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine() }),
  })
}

export function useDeleteExperience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobSeekerExperienceApi.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: jobSeekerExperienceKeys.mine() }),
  })
}
