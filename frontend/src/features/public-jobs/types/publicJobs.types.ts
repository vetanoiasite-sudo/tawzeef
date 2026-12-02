/** Mirrors backend/src/Tawzeef.Application/Features/PublicJobs/PublicJobDtos.cs. */

import type { RequiredLanguageResponse } from '@/shared/lib/jobRequirements'

export type EmploymentTypeCode = 'FullTime' | 'PartTime' | 'Contract'

/** Mirrors the same enums on JobSeekerProfile — 'Unspecified' only appears on legacy ads. */
export type RequiredCareerLevelCode = 'Student' | 'Experienced' | 'Manager' | 'SeniorManagement' | 'Unspecified'

export type RequiredDetailedCareerLevelCode =
  'Intern' | 'Junior' | 'MidLevel' | 'Senior' | 'TeamLead' | 'SectionHead' | 'Manager' | 'Consultant'

export type JobListItem = {
  id: string
  title: string
  employerDisplayName: string
  employerLogoUrl: string | null
  /** Which office this ad belongs to — confirmed 2026-11-24: every job ad must show its office. */
  officeId: string
  officeName: string
  city: string | null
  category: string | null
  employmentType: EmploymentTypeCode | null
  requiredMinYearsOfExperience: number | null
  publishedAt: string | null
  expiresAt: string | null
} & JobMatch

/** How well the viewing job seeker's profile meets the ad's requirements — all null unless the
 * viewer is a logged-in job seeker. */
export type JobMatch = {
  matchPercent: number | null
  matchedConditions: number | null
  totalConditions: number | null
}

export type JobDetails = {
  id: string
  title: string
  description: string | null
  workingHours: string | null
  address: string | null
  governorate: string | null
  city: string | null
  category: string | null
  employmentType: EmploymentTypeCode | null
  salaryMin: number | null
  salaryMax: number | null
  // No vacancyCount — never shown to a job seeker (employer/office only), per explicit product
  // decision; the backend DTO doesn't carry it at all.
  requiredCareerLevel: RequiredCareerLevelCode | null
  requiredDetailedCareerLevel: RequiredDetailedCareerLevelCode | null
  requiredComputerSkills: boolean
  requiredJobTitle: string | null
  requiredEducationLevel: string | null
  requiredMinYearsOfExperience: number | null
  requiredConscription: string | null
  requiredLanguages: RequiredLanguageResponse[]
  employerDisplayName: string
  employerLogoUrl: string | null
  officeId: string
  officeName: string
  publishedAt: string | null
  expiresAt: string | null
  contactNote: string
  /** The viewing job seeker's own active (non-withdrawn) application id for this ad, if any —
   * null for anonymous/other-role viewers or a seeker who hasn't applied (or withdrew). */
  myApplicationId: string | null
} & JobMatch

/** Home page "trust strip" — real platform counts. */
export type PublicPlatformStats = {
  activeJobsCount: number
  approvedEmployersCount: number
  approvedJobSeekersCount: number
}

/** A city actually carried by a live ad, with how many — drives the home page "browse by
 * city" section instead of a static governorate list. */
export type PublicCity = {
  city: string
  jobCount: number
}

export type JobSearchFilter = {
  keyword?: string
  governorate?: string
  city?: string
  category?: string
  employerName?: string
  employmentType?: EmploymentTypeCode
  pageIndex: number
  pageSize: number
}
