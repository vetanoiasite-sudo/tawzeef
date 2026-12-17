import type { CreateJobSeekerLanguageFormValues } from '@/features/jobseeker-languages'
import type { CreateJobSeekerExperienceFormValues } from '@/features/jobseeker-experiences'
import type { CreateJobSeekerCourseFormValues } from '@/features/jobseeker-courses'
import type { CvRead } from '../types/cvReading.types'

/** The form fields a CV can fill, as the sign-up wizard and the profile form name them. */
export type CvFormValues = {
  fullName?: string
  mobileNumber?: string
  email?: string
  dateOfBirth?: string
  gender?: 'Male' | 'Female'
  socialStatus?: string
  conscriptionStatus?: string
  conscriptionServiceRating?: string
  conscriptionExemptionReason?: string
  governorate?: string
  city?: string
  address?: string
  jobTitleCategoryId?: string
  jobTitle?: string
  careerLevel?: string
  yearsOfExperience?: string
  educationLevel?: string
  basicEducationStage?: string
  intermediateEducationTrack?: string
  postIntermediateType?: string
  postIntermediateDetail?: string
  facultyName?: string
  specialization?: string
  university?: string
  graduationYear?: string
  hasComputerSkills?: boolean
  computerSkillsDetail?: string
  skills?: string
  careerSummary?: string
}

/** Every field the CV has, as form values. Confirmed 2026-12-17 (product owner): reading a CV
 * REPLACES what's in those fields — the person then edits anything that's wrong. Fields the CV
 * doesn't have aren't in the result, so what was typed there stays. */
export function cvFormValues(cv: CvRead): CvFormValues {
  const out: CvFormValues = {}
  const put = <K extends keyof CvFormValues>(key: K, value: CvFormValues[K] | null | undefined) => {
    if (value !== null && value !== undefined && value !== '') out[key] = value
  }
  put('fullName', cv.fullName)
  put('mobileNumber', cv.mobileNumber)
  put('email', cv.email)
  put('dateOfBirth', cv.dateOfBirth)
  put('gender', cv.gender)
  put('socialStatus', cv.socialStatus)
  put('conscriptionStatus', cv.conscriptionStatus)
  put('conscriptionServiceRating', cv.conscriptionServiceRating)
  put('conscriptionExemptionReason', cv.conscriptionExemptionReason)
  put('governorate', cv.governorate)
  put('city', cv.city)
  put('address', cv.address)
  if (cv.jobTitle && cv.jobTitleCategoryId) {
    put('jobTitleCategoryId', cv.jobTitleCategoryId)
    put('jobTitle', cv.jobTitle)
  }
  put('careerLevel', cv.careerLevel)
  put('yearsOfExperience', cv.yearsOfExperience != null ? String(cv.yearsOfExperience) : null)
  put('educationLevel', cv.educationLevel)
  put('basicEducationStage', cv.basicEducationStage)
  put('intermediateEducationTrack', cv.intermediateEducationTrack)
  put('postIntermediateType', cv.postIntermediateType)
  put('postIntermediateDetail', cv.postIntermediateDetail)
  put('facultyName', cv.facultyName)
  put('specialization', cv.specialization)
  put('university', cv.university)
  put('graduationYear', cv.graduationYear != null ? String(cv.graduationYear) : null)
  put('hasComputerSkills', cv.hasComputerSkills)
  put('computerSkillsDetail', cv.computerSkillsDetail)
  put('skills', cv.skills)
  put('careerSummary', cv.careerSummary)
  return out
}

/** Only the keys a form has — `cvFormValues` restricted to them. */
export function pickCvValues<K extends keyof CvFormValues>(
  values: CvFormValues,
  keys: readonly K[],
): Pick<CvFormValues, K> {
  const out: Pick<CvFormValues, K> = {} as Pick<CvFormValues, K>
  for (const key of keys) if (values[key] !== undefined) out[key] = values[key]
  return out
}

export function cvLanguages(cv: CvRead): CreateJobSeekerLanguageFormValues[] {
  return cv.languages.map((l) => {
    const level = l.level as CreateJobSeekerLanguageFormValues['readingLevel']
    return {
      languageCode: l.languageCode as CreateJobSeekerLanguageFormValues['languageCode'],
      otherLanguageName: l.otherLanguageName ?? '',
      readingLevel: level,
      writingLevel: level,
      listeningLevel: level,
      speakingLevel: level,
    }
  })
}

export function cvExperiences(cv: CvRead): CreateJobSeekerExperienceFormValues[] {
  return cv.experiences.map((e) => ({
    companyName: e.companyName ?? '',
    jobTitle: e.jobTitle ?? '',
    responsibilities: e.responsibilities ?? '',
    startDate: e.startDate ?? '',
    isCurrent: e.isCurrent,
    endDate: e.endDate ?? '',
  }))
}

export function cvCourses(cv: CvRead): CreateJobSeekerCourseFormValues[] {
  return cv.courses.map((c) => ({
    title: c.title,
    institution: c.institution ?? '',
    whatLearned: '',
    kind: c.kind,
    achievedMonth: c.achievedMonth != null ? String(c.achievedMonth) : '',
    achievedYear: c.achievedYear != null ? String(c.achievedYear) : '',
    grade: c.grade ?? '',
  }))
}

/** What a CV filled, for the "اتملا من الـ CV" notice: field keys (cvReading:field.*) and list counts. */
export function cvSummary(cv: CvRead, keys: readonly (keyof CvFormValues)[]) {
  const values = cvFormValues(cv)
  return {
    filled: keys.filter((k) => values[k] !== undefined && k !== 'jobTitleCategoryId'),
    languages: cv.languages.length,
    experiences: cv.experiences.length,
    courses: cv.courses.length,
  }
}
export type CvSummary = ReturnType<typeof cvSummary>

/** Lists merge: a CV language replaces the same language; experiences/courses already there stay. */
export function mergeLanguages(
  current: CreateJobSeekerLanguageFormValues[],
  fromCv: CreateJobSeekerLanguageFormValues[],
): CreateJobSeekerLanguageFormValues[] {
  const key = (l: CreateJobSeekerLanguageFormValues) =>
    l.languageCode === 'Other' ? `Other:${l.otherLanguageName.trim()}` : l.languageCode
  const incoming = new Set(fromCv.map(key))
  return [...current.filter((l) => !incoming.has(key(l))), ...fromCv]
}

export function mergeByKey<T>(current: T[], fromCv: T[], key: (item: T) => string): T[] {
  const existing = new Set(current.map(key))
  return [...current, ...fromCv.filter((item) => !existing.has(key(item)))]
}
