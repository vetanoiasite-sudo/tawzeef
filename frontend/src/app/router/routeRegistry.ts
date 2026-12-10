import { advertiserDashboardRoutes } from '@/features/advertiser-dashboard'
import { auditLogRoutes } from '@/features/audit-log'
import { authRoutes } from '@/features/auth'
import { complaintsRoutes } from '@/features/complaints'
import { cooperatingCompaniesRoutes } from '@/features/cooperating-companies'
import { employerJobAdsRoutes } from '@/features/employer-job-ads'
import { employerProfileRoutes } from '@/features/employer-profile'
import { homeRoutes } from '@/features/home'
import { interviewsAndReportsRoutes } from '@/features/interviews-and-reports'
import { jobSeekerApplicationsRoutes } from '@/features/job-seeker-applications'
import { jobSeekerCoursesRoutes } from '@/features/jobseeker-courses'
import { jobSeekerExperiencesRoutes } from '@/features/jobseeker-experiences'
import { jobSeekerLanguagesRoutes } from '@/features/jobseeker-languages'
import { jobSeekerProfileRoutes } from '@/features/jobseeker-profile'
import { notificationsRoutes } from '@/features/notifications'
import { officeAccountsRoutes } from '@/features/office-accounts'
import { officeComplaintsReviewRoutes } from '@/features/office-complaints-review'
import { officeDashboardRoutes } from '@/features/office-dashboard'
import { officeEmployedJobSeekersRoutes } from '@/features/office-employed-jobseekers'
import { officeEmployerReviewRoutes } from '@/features/office-employer-review'
import { officeCommercialAdPackagesRoutes } from '@/features/office-commercial-ad-packages'
import { officeCommercialAdsReviewRoutes } from '@/features/office-commercial-ads-review'
import { officeJobAdPackagesRoutes } from '@/features/office-job-ad-packages'
import { officeJobAdsReviewRoutes } from '@/features/office-job-ads-review'
import { officeJobSeekerReviewRoutes } from '@/features/office-jobseeker-review'
import { officeProfileRoutes } from '@/features/office-profile'
import { officeReportsRoutes } from '@/features/office-reports'
import { officeSuggestionsReviewRoutes } from '@/features/office-suggestions-review'
import { officeUserProfileRoutes } from '@/features/office-user-profile'
import { officeUsersRoutes } from '@/features/office-users'
import { officeDataEntryRoutes } from '@/features/office-data-entry'
import { employerStaffRoutes } from '@/features/employer-staff'
import { platformSettingsRoutes } from '@/features/platform-settings'
import { publicJobsRoutes } from '@/features/public-jobs'
import { suggestionsRoutes } from '@/features/suggestions'
import { superAdminRoutes } from '@/features/super-admin'
import type { AppRouteDef } from './types'

/**
 * The single list of routes (PROJECT_ARCHITECTURE_FRONTEND.md §13.1) — the router tree, the nav
 * menu, and any "which routes can this role reach" test all derive from this array, not from
 * three separately-maintained lists.
 */
export const routeRegistry: AppRouteDef[] = [
  ...homeRoutes,
  ...authRoutes,
  ...officeDashboardRoutes,
  ...superAdminRoutes,
  ...jobSeekerProfileRoutes,
  ...jobSeekerCoursesRoutes,
  ...jobSeekerLanguagesRoutes,
  ...jobSeekerExperiencesRoutes,
  ...employerProfileRoutes,
  ...officeJobSeekerReviewRoutes,
  ...officeEmployedJobSeekersRoutes,
  ...officeEmployerReviewRoutes,
  ...complaintsRoutes,
  ...officeComplaintsReviewRoutes,
  ...officeUsersRoutes,
  ...officeDataEntryRoutes,
  ...employerStaffRoutes,
  ...officeUserProfileRoutes,
  ...publicJobsRoutes,
  ...employerJobAdsRoutes,
  ...officeJobAdsReviewRoutes,
  ...officeJobAdPackagesRoutes,
  ...advertiserDashboardRoutes,
  ...officeCommercialAdsReviewRoutes,
  ...officeCommercialAdPackagesRoutes,
  ...jobSeekerApplicationsRoutes,
  ...interviewsAndReportsRoutes,
  ...suggestionsRoutes,
  ...officeSuggestionsReviewRoutes,
  ...notificationsRoutes,
  ...auditLogRoutes,
  ...platformSettingsRoutes,
  ...officeProfileRoutes,
  ...cooperatingCompaniesRoutes,
  ...officeAccountsRoutes,
  ...officeReportsRoutes,
]
