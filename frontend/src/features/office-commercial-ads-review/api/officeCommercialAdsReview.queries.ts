import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeCommercialAdsReviewApi } from './officeCommercialAdsReview.api'
import { officeCommercialAdsReviewKeys } from './officeCommercialAdsReview.keys'
import type { ReviewQueueFilter } from '../types/officeCommercialAdsReview.types'

export function useCommercialAdsReviewQueue(filter: ReviewQueueFilter) {
  return useQuery({
    queryKey: officeCommercialAdsReviewKeys.queue(filter),
    queryFn: () => officeCommercialAdsReviewApi.listQueue(filter),
  })
}

export function useOfficeCommercialAdDetail(id: string) {
  return useQuery({
    queryKey: officeCommercialAdsReviewKeys.detail(id),
    queryFn: () => officeCommercialAdsReviewApi.getById(id),
    enabled: id.length > 0,
  })
}

export function useApproveCommercialAd(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => officeCommercialAdsReviewApi.approve(id),
    onSuccess: (data) => queryClient.setQueryData(officeCommercialAdsReviewKeys.detail(id), data),
  })
}

export function useRejectCommercialAd(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reason: string) => officeCommercialAdsReviewApi.reject({ id, reason }),
    onSuccess: (data) => queryClient.setQueryData(officeCommercialAdsReviewKeys.detail(id), data),
  })
}

export function usePauseCommercialAd(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => officeCommercialAdsReviewApi.pause(id),
    onSuccess: (data) => queryClient.setQueryData(officeCommercialAdsReviewKeys.detail(id), data),
  })
}

export function useResumeCommercialAd(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => officeCommercialAdsReviewApi.resume(id),
    onSuccess: (data) => queryClient.setQueryData(officeCommercialAdsReviewKeys.detail(id), data),
  })
}

export function useConfirmCommercialAdPayment(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (vars: { file: File }) => officeCommercialAdsReviewApi.confirmPayment({ id, ...vars }),
    onSuccess: (data) => queryClient.setQueryData(officeCommercialAdsReviewKeys.detail(id), data),
  })
}
