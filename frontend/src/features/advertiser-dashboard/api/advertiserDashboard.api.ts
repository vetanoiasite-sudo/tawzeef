import { httpClient } from '@/shared/api/httpClient'
import type {
  AdvertiserOfficeStatus,
  AdvertiserProfile,
  CommercialAdDetail,
  CommercialAdListItem,
  CommercialAdPackageOption,
  CommercialAdQueryFilter,
  CreateCommercialAdPayload,
  UpdateAdvertiserProfilePayload,
  UpdateCommercialAdPayload,
} from '../types/advertiserDashboard.types'

export const advertiserDashboardApi = {
  getMyProfile: () => httpClient.get<AdvertiserProfile>('/api/advertiser/me'),
  updateMyProfile: (payload: UpdateAdvertiserProfilePayload) =>
    httpClient.put<AdvertiserProfile>('/api/advertiser/me', payload),
  getMyOffices: () => httpClient.get<AdvertiserOfficeStatus[]>('/api/advertiser/me/offices'),
  submitToOffices: (payload: { officeIds: string[]; allOffices: boolean }) =>
    httpClient.post<AdvertiserOfficeStatus[]>('/api/advertiser/me/offices', payload),

  listMine: (filter: CommercialAdQueryFilter) =>
    httpClient.getPaged<CommercialAdListItem[]>('/api/advertiser/commercial-ads', {
      status: filter.status,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getById: (id: string) => httpClient.get<CommercialAdDetail>(`/api/advertiser/commercial-ads/${id}`),
  // What the create/edit form's package picker offers — active packages for the office the
  // advertiser picked (confirmed 2026-11-30: the advertiser chooses the package, not the office).
  listActivePackagesForOffice: (officeId: string) =>
    httpClient.get<CommercialAdPackageOption[]>('/api/advertiser/commercial-ads/packages', { query: { officeId } }),
  create: (payload: CreateCommercialAdPayload) => {
    const form = new FormData()
    form.append('OfficeId', payload.officeId)
    form.append('CommercialAdPackageId', payload.commercialAdPackageId)
    form.append('Title', payload.title)
    if (payload.clickThroughUrl) form.append('ClickThroughUrl', payload.clickThroughUrl)
    form.append('Image', payload.image)
    return httpClient.post<CommercialAdDetail>('/api/advertiser/commercial-ads', form)
  },
  update: (id: string, payload: UpdateCommercialAdPayload) =>
    httpClient.put<CommercialAdDetail>(`/api/advertiser/commercial-ads/${id}`, payload),
  submit: (id: string) => httpClient.post<CommercialAdDetail>(`/api/advertiser/commercial-ads/${id}/submit`),
}
