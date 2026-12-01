import type { CommercialAdQueryFilter } from '../types/advertiserDashboard.types'

export const advertiserDashboardKeys = {
  myProfile: () => ['advertiserDashboard', 'me'] as const,
  myOffices: () => ['advertiserDashboard', 'me', 'offices'] as const,
  ads: ['advertiserDashboard', 'ads'] as const,
  adsList: (filter: CommercialAdQueryFilter) =>
    [...advertiserDashboardKeys.ads, 'list', filter] as const,
  adDetail: (id: string) => [...advertiserDashboardKeys.ads, 'detail', id] as const,
  activePackages: (officeId: string) => ['advertiserDashboard', 'packages', officeId] as const,
}
