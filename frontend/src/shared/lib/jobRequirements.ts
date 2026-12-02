/** Fixed vocabularies shared by the job seeker's "البيانات الوظيفية" and a job ad's structured
 * requirements — values mirror the backend enum names exactly. Labels live in the shared
 * `jobRequirements` i18n namespace (shared/i18n/jobRequirements.ar.ts). */

export const GENDERS = ['Male', 'Female'] as const
export type GenderCode = (typeof GENDERS)[number]

export const LANGUAGE_CODES = [
  'Arabic',
  'English',
  'French',
  'German',
  'Italian',
  'Spanish',
  'Chinese',
  'Russian',
  'Turkish',
  'Other',
] as const
export type LanguageCode = (typeof LANGUAGE_CODES)[number]

/** A job ad can only require a named language, never 'Other'. */
export const REQUIRABLE_LANGUAGE_CODES = LANGUAGE_CODES.filter(
  (c): c is Exclude<LanguageCode, 'Other'> => c !== 'Other',
)
export type RequirableLanguageCode = Exclude<LanguageCode, 'Other'>

export const LANGUAGE_PROFICIENCY_LEVELS = ['Weak', 'Fair', 'Good', 'VeryGood', 'Excellent'] as const
export type LanguageProficiencyLevelCode = (typeof LANGUAGE_PROFICIENCY_LEVELS)[number]

/** Ordered lowest → highest; a requirement means "this level or above". */
export const REQUIRED_EDUCATION_LEVELS = [
  'Primary',
  'Preparatory',
  'Secondary',
  'Intermediate',
  'PostIntermediate',
  'Higher',
  'Postgraduate',
] as const
export type RequiredEducationLevelCode = (typeof REQUIRED_EDUCATION_LEVELS)[number]

export const CONSCRIPTION_REQUIREMENTS = ['CompletedOnly', 'CompletedOrExempted'] as const
export type ConscriptionRequirementCode = (typeof CONSCRIPTION_REQUIREMENTS)[number]

/** 'Unspecified' is deliberately absent — a job ad's "غير ملزم" is null. */
export const REQUIRED_CAREER_LEVELS = ['Student', 'Experienced', 'Manager', 'SeniorManagement'] as const
export type RequiredCareerLevelCode = (typeof REQUIRED_CAREER_LEVELS)[number]

export const DETAILED_CAREER_LEVELS = [
  'Intern',
  'Junior',
  'MidLevel',
  'Senior',
  'TeamLead',
  'SectionHead',
  'Manager',
  'Consultant',
] as const
export type DetailedCareerLevelCode = (typeof DETAILED_CAREER_LEVELS)[number]

// Matched by name: the backend exposes no stable id/enum for this category.
export const ENGINEERING_CATEGORY_NAME = 'هندسة وإنتاج'

export const MAX_REQUIRED_YEARS_OF_EXPERIENCE = 30
export const REQUIRED_YEARS_OF_EXPERIENCE_OPTIONS = Array.from(
  { length: MAX_REQUIRED_YEARS_OF_EXPERIENCE },
  (_, i) => i + 1,
)

export type RequiredLanguage = {
  languageCode: RequirableLanguageCode
  minLevel: LanguageProficiencyLevelCode
}

/** As returned by the API — kept loose (string) since it's read-only display data. */
export type RequiredLanguageResponse = {
  languageCode: string
  minLevel: string
}

/** The structured requirement block on a job ad, as edited by JobRequirementsSection. */
export type JobRequirementsValue = {
  /** '' until picked — required before saving. */
  categoryId: string
  /** A job-title option name within the category; null = any title. */
  requiredJobTitle: string | null
  requiredCareerLevel: RequiredCareerLevelCode | null
  requiredDetailedCareerLevel: DetailedCareerLevelCode | null
  requiredComputerSkills: boolean
  requiredEducationLevel: RequiredEducationLevelCode | null
  requiredMinYearsOfExperience: number | null
  requiredConscription: ConscriptionRequirementCode | null
  requiredLanguages: RequiredLanguage[]
}

function isOneOf<T extends string>(list: readonly T[], value: string | null | undefined): value is T {
  return value != null && (list as readonly string[]).includes(value)
}

/** Builds the editable value from an existing ad's response fields (legacy/unknown values → null). */
export function toJobRequirementsValue(ad?: {
  categoryId: string | null
  requiredJobTitle: string | null
  requiredCareerLevel: string | null
  requiredDetailedCareerLevel: string | null
  requiredComputerSkills: boolean
  requiredEducationLevel: string | null
  requiredMinYearsOfExperience: number | null
  requiredConscription: string | null
  requiredLanguages: RequiredLanguageResponse[]
}): JobRequirementsValue {
  return {
    categoryId: ad?.categoryId ?? '',
    requiredJobTitle: ad?.requiredJobTitle ?? null,
    requiredCareerLevel: isOneOf(REQUIRED_CAREER_LEVELS, ad?.requiredCareerLevel) ? ad.requiredCareerLevel : null,
    requiredDetailedCareerLevel: isOneOf(DETAILED_CAREER_LEVELS, ad?.requiredDetailedCareerLevel)
      ? ad.requiredDetailedCareerLevel
      : null,
    requiredComputerSkills: ad?.requiredComputerSkills ?? false,
    requiredEducationLevel: isOneOf(REQUIRED_EDUCATION_LEVELS, ad?.requiredEducationLevel)
      ? ad.requiredEducationLevel
      : null,
    requiredMinYearsOfExperience: ad?.requiredMinYearsOfExperience ?? null,
    requiredConscription: isOneOf(CONSCRIPTION_REQUIREMENTS, ad?.requiredConscription)
      ? ad.requiredConscription
      : null,
    requiredLanguages: (ad?.requiredLanguages ?? []).flatMap((l) =>
      isOneOf(REQUIRABLE_LANGUAGE_CODES, l.languageCode) && isOneOf(LANGUAGE_PROFICIENCY_LEVELS, l.minLevel)
        ? [{ languageCode: l.languageCode, minLevel: l.minLevel }]
        : [],
    ),
  }
}

/** The request-body shape shared by the employer create/update and office edit endpoints. */
export function toJobRequirementsRequest(value: JobRequirementsValue) {
  return {
    categoryId: value.categoryId,
    requiredJobTitle: value.requiredJobTitle || null,
    requiredCareerLevel: value.requiredCareerLevel,
    requiredDetailedCareerLevel: value.requiredDetailedCareerLevel,
    requiredComputerSkills: value.requiredComputerSkills,
    requiredEducationLevel: value.requiredEducationLevel,
    requiredMinYearsOfExperience: value.requiredMinYearsOfExperience,
    requiredConscription: value.requiredConscription,
    requiredLanguages: value.requiredLanguages,
  }
}
export type JobRequirementsRequest = ReturnType<typeof toJobRequirementsRequest>
