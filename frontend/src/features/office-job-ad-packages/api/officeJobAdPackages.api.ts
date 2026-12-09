import { httpClient } from '@/shared/api/httpClient'
import type {
  JobAdvertisementPackage,
  JobAdvertisementPackagePayload,
  ExtraCvPrice,
} from '../types/officeJobAdPackages.types'

export const officeJobAdPackagesApi = {
  list: () => httpClient.get<JobAdvertisementPackage[]>('/api/office/job-advertisement-packages'),
  update: ({ id, payload }: { id: string; payload: JobAdvertisementPackagePayload }) =>
    httpClient.put<JobAdvertisementPackage>(`/api/office/job-advertisement-packages/${id}`, payload),
  // 2026-12-09: the price of one extra CV (null = not sold).
  getExtraCvPrice: () => httpClient.get<ExtraCvPrice>('/api/office/job-advertisement-packages/extra-cv-price'),
  setExtraCvPrice: (extraCvPrice: number | null) =>
    httpClient.put<ExtraCvPrice>('/api/office/job-advertisement-packages/extra-cv-price', { extraCvPrice }),
}
