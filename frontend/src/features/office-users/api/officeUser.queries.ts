import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeUserApi } from './officeUser.api'
import { officeUserKeys } from './officeUser.keys'

export function useOfficeUsers() {
  return useQuery({
    queryKey: officeUserKeys.list(),
    queryFn: officeUserApi.list,
  })
}

/** Role templates + grantable permissions with Arabic labels — fixed in the backend, so cached. */
export function useOfficePermissionCatalogue() {
  return useQuery({
    queryKey: officeUserKeys.catalogue(),
    queryFn: officeUserApi.catalogue,
    staleTime: 10 * 60_000,
  })
}

/** "صلاحياتي" — also what keeps the session's permission codes current (OfficePermissionsSync). */
export function useMyOfficePermissions(enabled = true) {
  return useQuery({
    queryKey: officeUserKeys.myPermissions(),
    queryFn: officeUserApi.myPermissions,
    enabled,
  })
}

export function useInviteOfficeUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserApi.invite,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: officeUserKeys.list() })
      void queryClient.invalidateQueries({ queryKey: officeUserKeys.invites() })
    },
  })
}

/** "دعوات مستنية" (2026-12-15). */
export function usePendingOfficeInvites() {
  return useQuery({
    queryKey: officeUserKeys.invites(),
    queryFn: officeUserApi.listInvites,
  })
}

export function useResendOfficeInvite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserApi.resendInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: officeUserKeys.invites() }),
  })
}

export function useCancelOfficeInvite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserApi.cancelInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: officeUserKeys.invites() }),
  })
}

export function useUpdateOfficeUserPermissions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserApi.updatePermissions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: officeUserKeys.list() })
      void queryClient.invalidateQueries({ queryKey: officeUserKeys.myPermissions() })
    },
  })
}

export function useDeactivateOfficeUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserApi.deactivate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: officeUserKeys.list() }),
  })
}
