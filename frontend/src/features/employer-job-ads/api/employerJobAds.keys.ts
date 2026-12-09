import type { ApplicantsFilter, JobAdQueryFilter } from '../types/employerJobAds.types'

export const employerJobAdsKeys = {
  all: ['employerJobAds'] as const,
  list: (filter: JobAdQueryFilter) => [...employerJobAdsKeys.all, 'list', filter] as const,
  detail: (id: string) => [...employerJobAdsKeys.all, 'detail', id] as const,
  applicants: (adId: string, filter: ApplicantsFilter) =>
    [...employerJobAdsKeys.all, 'applicants', adId, filter] as const,
  applicantProfile: (applicationId: string) =>
    [...employerJobAdsKeys.all, 'applicantProfile', applicationId] as const,
  activePackages: (officeId: string) => [...employerJobAdsKeys.all, 'activePackages', officeId] as const,
  cvTopUps: (adId: string) => [...employerJobAdsKeys.all, 'cvTopUps', adId] as const,
}
