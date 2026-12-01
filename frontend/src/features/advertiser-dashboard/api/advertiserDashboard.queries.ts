import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { advertiserDashboardApi } from './advertiserDashboard.api'
import { advertiserDashboardKeys } from './advertiserDashboard.keys'
import type {
  CommercialAdQueryFilter,
  CreateCommercialAdPayload,
  UpdateAdvertiserProfilePayload,
  UpdateCommercialAdPayload,
} from '../types/advertiserDashboard.types'

export function useMyAdvertiserProfile() {
  return useQuery({
    queryKey: advertiserDashboardKeys.myProfile(),
    queryFn: advertiserDashboardApi.getMyProfile,
  })
}

export function useUpdateMyAdvertiserProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateAdvertiserProfilePayload) => advertiserDashboardApi.updateMyProfile(payload),
    onSuccess: (data) => queryClient.setQueryData(advertiserDashboardKeys.myProfile(), data),
  })
}

export function useMyAdvertiserOffices() {
  return useQuery({
    queryKey: advertiserDashboardKeys.myOffices(),
    queryFn: advertiserDashboardApi.getMyOffices,
  })
}

export function useMyCommercialAds(filter: CommercialAdQueryFilter) {
  return useQuery({
    queryKey: advertiserDashboardKeys.adsList(filter),
    queryFn: () => advertiserDashboardApi.listMine(filter),
  })
}

export function useMyCommercialAdDetail(id: string) {
  return useQuery({
    queryKey: advertiserDashboardKeys.adDetail(id),
    queryFn: () => advertiserDashboardApi.getById(id),
    enabled: id.length > 0,
  })
}

/** The create/edit-ad form's package picker — active packages for whichever office the
 * advertiser currently has selected. */
export function useActiveCommercialAdPackages(officeId: string) {
  return useQuery({
    queryKey: advertiserDashboardKeys.activePackages(officeId),
    queryFn: () => advertiserDashboardApi.listActivePackagesForOffice(officeId),
    enabled: officeId.length > 0,
  })
}

export function useCreateCommercialAd() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCommercialAdPayload) => advertiserDashboardApi.create(payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: advertiserDashboardKeys.ads }),
  })
}

export function useUpdateCommercialAd(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateCommercialAdPayload) => advertiserDashboardApi.update(id, payload),
    onSuccess: (data) => queryClient.setQueryData(advertiserDashboardKeys.adDetail(id), data),
  })
}

export function useSubmitCommercialAd(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => advertiserDashboardApi.submit(id),
    onSuccess: (data) => queryClient.setQueryData(advertiserDashboardKeys.adDetail(id), data),
  })
}
