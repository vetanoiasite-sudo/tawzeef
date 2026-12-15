import { httpClient } from '@/shared/api/httpClient'
import type {
  ApplicantsFilter,
  OfficeApplicantListItem,
  OfficeJobAdDetail,
  OfficeJobAdListItem,
  ReviewQueueFilter,
  UpdateJobAdPayload,
} from '../types/officeJobAdsReview.types'
import type { AssignJobCategoryPayload } from '@/features/job-categories'
import type { CvTopUp } from '@/shared/lib/cvTopUps'

export const officeJobAdsReviewApi = {
  listQueue: (filter: ReviewQueueFilter) =>
    httpClient.getPaged<OfficeJobAdListItem[]>('/api/office/job-advertisements', {
      status: filter.status,
      awaitingPaymentOnly: filter.awaitingPaymentOnly,
      search: filter.search || undefined,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getById: (id: string) =>
    httpClient.get<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}`),
  update: ({ id, payload }: { id: string; payload: UpdateJobAdPayload }) =>
    httpClient.put<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}`, payload),
  assignCategory: ({ id, payload }: { id: string; payload: AssignJobCategoryPayload }) =>
    httpClient.post<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}/category`, payload),
  approve: (id: string) =>
    httpClient.post<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}/approve`),
  reject: ({ id, reason }: { id: string; reason: string }) =>
    httpClient.post<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}/reject`, { reason }),
  pause: (id: string) =>
    httpClient.post<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}/pause`),
  resume: (id: string) =>
    httpClient.post<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}/resume`),
  // Confirmed 2026-11-30: no package field anymore — the employer already picked one at
  // ad-creation time, this just records the payment against it.
  confirmPayment: ({ id, file }: { id: string; file: File }) => {
    const form = new FormData()
    form.append('File', file)
    return httpClient.post<OfficeJobAdDetail>(`/api/office/job-advertisements/${id}/payment/confirm`, form)
  },
  listApplicants: (adId: string, filter: ApplicantsFilter) =>
    httpClient.getPaged<OfficeApplicantListItem[]>(
      `/api/office/job-advertisements/${adId}/applicants`,
      {
        pageIndex: filter.pageIndex,
        pageSize: filter.pageSize,
      },
    ),
  // 2026-12-09: the company's "see more CVs" requests on this ad.
  listCvTopUps: (adId: string) => httpClient.get<CvTopUp[]>(`/api/office/job-advertisements/${adId}/cv-topups`),
  confirmCvTopUp: ({ topUpId, file }: { topUpId: string; file: File }) => {
    const form = new FormData()
    form.append('File', file)
    return httpClient.post<CvTopUp>(`/api/office/job-advertisements/cv-topups/${topUpId}/confirm`, form)
  },
  rejectCvTopUp: ({ topUpId, reason }: { topUpId: string; reason: string }) =>
    httpClient.post<CvTopUp>(`/api/office/job-advertisements/cv-topups/${topUpId}/reject`, { reason }),
}
