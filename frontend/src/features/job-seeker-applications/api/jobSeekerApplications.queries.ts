import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { jobSeekerApplicationsApi } from './jobSeekerApplications.api'
import { jobSeekerApplicationsKeys } from './jobSeekerApplications.keys'
import { publicJobsKeys } from '@/features/public-jobs/api/publicJobs.keys'
import type { MyApplicationsFilter } from '../types/jobSeekerApplications.types'

export function useMyApplications(filter: MyApplicationsFilter) {
  return useQuery({
    queryKey: jobSeekerApplicationsKeys.mine(filter),
    queryFn: () => jobSeekerApplicationsApi.listMine(filter),
  })
}

export function useMyApplicationDetail(id: string) {
  return useQuery({
    queryKey: jobSeekerApplicationsKeys.detail(id),
    queryFn: () => jobSeekerApplicationsApi.getMineById(id),
    enabled: id.length > 0,
  })
}

export function useApplyToJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobAdvertisementId: string) => jobSeekerApplicationsApi.apply(jobAdvertisementId),
    // Confirmed 2026-12-01: refetches the job detail so its myApplicationId picks up the new
    // application — the detail page then renders the "already applied" state on its own, instead
    // of tracking apply.isSuccess locally (which forgot the applied state on the next visit).
    onSuccess: (_, jobAdvertisementId) =>
      queryClient.invalidateQueries({ queryKey: publicJobsKeys.detail(jobAdvertisementId) }),
  })
}

export function useWithdrawApplication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => jobSeekerApplicationsApi.withdraw(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobSeekerApplicationsKeys.all }),
  })
}
