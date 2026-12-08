import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { employerStaffApi } from './employerStaff.api'

const keys = {
  all: ['employerStaff'] as const,
  list: () => ['employerStaff', 'list'] as const,
  activity: () => ['employerStaff', 'activity'] as const,
}

export function useEmployerStaff() {
  return useQuery({ queryKey: keys.list(), queryFn: employerStaffApi.list })
}

export function useEmployerActivity(enabled: boolean) {
  return useQuery({ queryKey: keys.activity(), queryFn: employerStaffApi.activity, enabled })
}

export function useInviteEmployerStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: employerStaffApi.invite,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.all }),
  })
}

export function useRemoveEmployerStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: employerStaffApi.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.all }),
  })
}
