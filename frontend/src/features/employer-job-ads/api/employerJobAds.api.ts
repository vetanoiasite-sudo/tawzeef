import { httpClient } from '@/shared/api/httpClient'
import { toJobRequirementsRequest } from '@/shared/lib/jobRequirements'
import { toJobTermsRequest } from '@/shared/lib/jobTerms'
import type { JobAdFormValues } from '../schemas/jobAd.schema'
import type {
  ApplicantListItem,
  ApplicantProfile,
  ApplicantsFilter,
  CvTopUp,
  CvTopUpOptions,
  JobAdDetail,
  JobAdListItem,
  JobAdPackageOption,
  JobAdQueryFilter,
  RequestCvTopUpPayload,
} from '../types/employerJobAds.types'

function toRequestDto(values: JobAdFormValues) {
  return {
    officeId: values.officeId,
    jobAdvertisementPackageId: values.jobAdvertisementPackageId,
    title: values.title,
    description: values.description || null,
    address: values.address || null,
    governorate: values.governorate || null,
    city: values.city || null,
    salaryMin: values.salaryMin === '' ? null : values.salaryMin,
    vacancyCount: values.vacancyCount,
    ...toJobRequirementsRequest(values),
    terms: toJobTermsRequest(values.terms, values.requiredComputerSkills),
  }
}

export const employerJobAdsApi = {
  listMine: (filter: JobAdQueryFilter) =>
    httpClient.getPaged<JobAdListItem[]>('/api/employer/job-advertisements', {
      status: filter.status,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getById: (id: string) => httpClient.get<JobAdDetail>(`/api/employer/job-advertisements/${id}`),
  // What the create/edit form's package picker offers — active packages for the office the
  // employer picked (confirmed 2026-11-30: the employer chooses the package, not the office).
  listActivePackagesForOffice: (officeId: string) =>
    httpClient.get<JobAdPackageOption[]>('/api/employer/job-advertisements/packages', { query: { officeId } }),
  create: (values: JobAdFormValues) =>
    httpClient.post<JobAdDetail>('/api/employer/job-advertisements', toRequestDto(values)),
  update: (id: string, values: JobAdFormValues) =>
    httpClient.put<JobAdDetail>(`/api/employer/job-advertisements/${id}`, toRequestDto(values)),
  submit: (id: string) =>
    httpClient.post<JobAdDetail>(`/api/employer/job-advertisements/${id}/submit`),
  close: (id: string) =>
    httpClient.post<JobAdDetail>(`/api/employer/job-advertisements/${id}/close`),
  renew: (id: string) =>
    httpClient.post<JobAdDetail>(`/api/employer/job-advertisements/${id}/renew`),
  listApplicants: (adId: string, filter: ApplicantsFilter) =>
    httpClient.getPaged<ApplicantListItem[]>(
      `/api/employer/job-advertisements/${adId}/applicants`,
      {
        pageIndex: filter.pageIndex,
        pageSize: filter.pageSize,
      },
    ),
  updateOutcome: ({
    applicationId,
    outcome,
    notes,
  }: {
    applicationId: string
    outcome: string
    notes?: string
  }) =>
    httpClient.post<void>(`/api/employer/applications/${applicationId}/outcome`, {
      outcome,
      notes,
    }),
  downloadCv: (applicationId: string) =>
    httpClient.getBlob(`/api/employer/applications/${applicationId}/cv`),
  getApplicantProfile: (applicationId: string) =>
    httpClient.get<ApplicantProfile>(`/api/employer/applications/${applicationId}/profile`),
  getApplicantPhoto: (applicationId: string) =>
    httpClient.getBlob(`/api/employer/applications/${applicationId}/photo`),
  // 2026-12-09: see more CVs (package upgrade / extra CVs).
  getCvTopUps: (adId: string) =>
    httpClient.get<CvTopUpOptions>(`/api/employer/job-advertisements/${adId}/cv-topups`),
  requestCvTopUp: (adId: string, payload: RequestCvTopUpPayload) =>
    httpClient.post<CvTopUp>(`/api/employer/job-advertisements/${adId}/cv-topups`, payload),
  cancelCvTopUp: (topUpId: string) =>
    httpClient.post<void>(`/api/employer/job-advertisements/cv-topups/${topUpId}/cancel`),
}
