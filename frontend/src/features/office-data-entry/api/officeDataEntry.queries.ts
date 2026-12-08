import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeDataEntryApi } from './officeDataEntry.api'
import type { WorkersFilter } from '../types/officeDataEntry.types'

export const officeDataEntryKeys = {
  all: ['officeDataEntry'] as const,
  list: (filter: WorkersFilter) => [...officeDataEntryKeys.all, 'list', filter] as const,
  detail: (id: string) => [...officeDataEntryKeys.all, 'detail', id] as const,
  recommended: (id: string, pageIndex: number) => [...officeDataEntryKeys.all, 'recommended', id, pageIndex] as const,
}

export function useDataEntryWorkers(filter: WorkersFilter, enabled = true) {
  return useQuery({
    queryKey: officeDataEntryKeys.list(filter),
    queryFn: () => officeDataEntryApi.list(filter),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useDataEntryWorker(id: string) {
  return useQuery({
    queryKey: officeDataEntryKeys.detail(id),
    queryFn: () => officeDataEntryApi.get(id),
    enabled: id.length > 0,
  })
}

export function useWorkerRecommendedJobs(id: string, pageIndex: number) {
  return useQuery({
    queryKey: officeDataEntryKeys.recommended(id, pageIndex),
    queryFn: () => officeDataEntryApi.recommendedJobs(id, pageIndex, 10),
    placeholderData: keepPreviousData,
  })
}

export function useCreateWorker() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeDataEntryApi.create,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: officeDataEntryKeys.all }),
  })
}

export function useApplyForWorkers() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeDataEntryApi.apply,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: officeDataEntryKeys.all }),
  })
}
