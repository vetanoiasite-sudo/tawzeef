import { httpClient } from '@/shared/api/httpClient'
import type { JobListItem } from '@/features/public-jobs'
import type {
  ApplyForWorkerResult,
  CreatedWorker,
  CreateWorkerPayload,
  DataEntryWorker,
  DataEntryWorkerDetail,
  WorkersFilter,
} from '../types/officeDataEntry.types'

const BASE = '/api/office/data-entry'

export const officeDataEntryApi = {
  list: (filter: WorkersFilter) =>
    httpClient.getPaged<DataEntryWorker[]>(`${BASE}/workers`, {
      search: filter.search,
      jobAdvertisementId: filter.jobAdvertisementId,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  create: (payload: CreateWorkerPayload) => httpClient.post<CreatedWorker>(`${BASE}/workers`, payload),
  /** 2026-12-16: the CV read while creating the worker becomes their CV document. */
  uploadCv: (workerId: string, file: File) => {
    const form = new FormData()
    form.append('DocumentType', 'Cv')
    form.append('File', file)
    return httpClient.post<unknown>(`${BASE}/workers/${workerId}/documents`, form)
  },
  get: (id: string) => httpClient.get<DataEntryWorkerDetail>(`${BASE}/workers/${id}`),
  recommendedJobs: (id: string, pageIndex: number, pageSize: number) =>
    httpClient.getPaged<JobListItem[]>(`${BASE}/workers/${id}/recommended-jobs`, { pageIndex, pageSize }),
  apply: (payload: { jobAdvertisementId: string; workerIds: string[] }) =>
    httpClient.post<ApplyForWorkerResult[]>(`${BASE}/applications`, payload),
}
