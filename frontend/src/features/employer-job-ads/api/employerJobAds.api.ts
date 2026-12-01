import { httpClient } from '@/shared/api/httpClient'
import type { JobAdFormValues } from '../schemas/jobAd.schema'
import type {
  ApplicantListItem,
  ApplicantProfile,
  ApplicantsFilter,
  JobAdDetail,
  JobAdListItem,
  JobAdPackageOption,
  JobAdQueryFilter,
} from '../types/employerJobAds.types'

function toRequestDto(values: JobAdFormValues) {
  return {
    officeId: values.officeId,
    jobAdvertisementPackageId: values.jobAdvertisementPackageId,
    title: values.title,
    description: values.description || null,
    experienceRequirement: values.experienceRequirement || null,
    workingHours: values.workingHours || null,
    address: values.address || null,
    category: values.category || null,
    suggestedCategoryId: values.suggestedCategoryId || null,
    governorate: values.governorate || null,
    city: values.city || null,
    employmentType: values.employmentType || null,
    salaryMin: values.salaryMin === '' ? null : values.salaryMin,
    salaryMax: values.salaryMax === '' ? null : values.salaryMax,
    vacancyCount: values.vacancyCount,
    requiredCareerLevel: values.requiredCareerLevel || null,
    requiredDetailedCareerLevel: values.requiredDetailedCareerLevel || null,
    requiredComputerSkills: values.requiredComputerSkills,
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
}
