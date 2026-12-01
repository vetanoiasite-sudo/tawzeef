import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeCommercialAdPackagesApi } from './officeCommercialAdPackages.api'
import { officeCommercialAdPackagesKeys } from './officeCommercialAdPackages.keys'
import type { CommercialAdPackagePayload } from '../types/officeCommercialAdPackages.types'

export function useOfficeCommercialAdPackages() {
  return useQuery({
    queryKey: officeCommercialAdPackagesKeys.list(),
    queryFn: officeCommercialAdPackagesApi.list,
  })
}

export function useUpdateCommercialAdPackage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CommercialAdPackagePayload }) =>
      officeCommercialAdPackagesApi.update({ id, payload }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: officeCommercialAdPackagesKeys.all }),
  })
}

export function useToggleCommercialAdPackageActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      activate
        ? officeCommercialAdPackagesApi.activate(id)
        : officeCommercialAdPackagesApi.deactivate(id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: officeCommercialAdPackagesKeys.all }),
  })
}
