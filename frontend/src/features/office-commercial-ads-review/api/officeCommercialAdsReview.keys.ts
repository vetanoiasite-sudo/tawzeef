import type { ReviewQueueFilter } from '../types/officeCommercialAdsReview.types'

export const officeCommercialAdsReviewKeys = {
  all: ['officeCommercialAdsReview'] as const,
  queue: (filter: ReviewQueueFilter) => [...officeCommercialAdsReviewKeys.all, 'queue', filter] as const,
  detail: (id: string) => [...officeCommercialAdsReviewKeys.all, 'detail', id] as const,
}
