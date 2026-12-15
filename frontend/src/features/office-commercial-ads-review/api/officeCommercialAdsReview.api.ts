import { httpClient } from '@/shared/api/httpClient'
import type {
  CommercialAdDetail,
  CommercialAdListItem,
  ReviewQueueFilter,
} from '../types/officeCommercialAdsReview.types'

export const officeCommercialAdsReviewApi = {
  listQueue: (filter: ReviewQueueFilter) =>
    httpClient.getPaged<CommercialAdListItem[]>('/api/office/commercial-ads', {
      status: filter.status,
      search: filter.search || undefined,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getById: (id: string) =>
    httpClient.get<CommercialAdDetail>(`/api/office/commercial-ads/${id}`),
  approve: (id: string) =>
    httpClient.post<CommercialAdDetail>(`/api/office/commercial-ads/${id}/approve`),
  reject: ({ id, reason }: { id: string; reason: string }) =>
    httpClient.post<CommercialAdDetail>(`/api/office/commercial-ads/${id}/reject`, { reason }),
  pause: (id: string) =>
    httpClient.post<CommercialAdDetail>(`/api/office/commercial-ads/${id}/pause`),
  resume: (id: string) =>
    httpClient.post<CommercialAdDetail>(`/api/office/commercial-ads/${id}/resume`),
  // Confirmed 2026-11-30: no package field here anymore — the advertiser already picked one at
  // creation, this just uploads the receipt.
  confirmPayment: ({ id, file }: { id: string; file: File }) => {
    const form = new FormData()
    form.append('File', file)
    return httpClient.post<CommercialAdDetail>(`/api/office/commercial-ads/${id}/payment/confirm`, form)
  },
}
