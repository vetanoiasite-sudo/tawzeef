import { httpClient } from '@/shared/api/httpClient'
import type {
  CommercialAdPackage,
  CommercialAdPackagePayload,
} from '../types/officeCommercialAdPackages.types'

export const officeCommercialAdPackagesApi = {
  list: () => httpClient.get<CommercialAdPackage[]>('/api/office/commercial-ad-packages'),
  update: ({ id, payload }: { id: string; payload: CommercialAdPackagePayload }) =>
    httpClient.put<CommercialAdPackage>(`/api/office/commercial-ad-packages/${id}`, payload),
  activate: (id: string) =>
    httpClient.post<CommercialAdPackage>(`/api/office/commercial-ad-packages/${id}/activate`),
  deactivate: (id: string) =>
    httpClient.post<CommercialAdPackage>(`/api/office/commercial-ad-packages/${id}/deactivate`),
}
