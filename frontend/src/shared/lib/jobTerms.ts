/** Job-ad terms added 2026-12-03 (product owner) — mirrors backend JobAdvertisementTerms.cs.
 *  The matched ones (experience, age, gender, social status, near-residence) raise the match;
 *  the rest is display-only. Labels live in the shared `jobRequirements` i18n namespace. */

export const EXPERIENCE_RANGES = [
  'NoExperience',
  'LessThanOneYear',
  'OneToThreeYears',
  'ThreeToFiveYears',
  'FiveToTenYears',
  'TenPlusYears',
] as const
export type ExperienceRangeCode = (typeof EXPERIENCE_RANGES)[number]

export const WORK_SHIFTS = ['Morning', 'Evening', 'FullDay', 'Online'] as const
export type WorkShiftCode = (typeof WORK_SHIFTS)[number]

/** Egyptian week order (starts Saturday). Values are .NET DayOfWeek names. */
export const WEEK_DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const
export type WeekDayCode = (typeof WEEK_DAYS)[number]

export const REQUIRABLE_GENDERS = ['Male', 'Female'] as const
export type RequirableGenderCode = (typeof REQUIRABLE_GENDERS)[number]

export const SOCIAL_STATUSES = ['Single', 'Married', 'MarriedWithDependents'] as const
export type SocialStatusCode = (typeof SOCIAL_STATUSES)[number]

export type WorkShiftValue = { shift: WorkShiftCode; from: string; to: string }

/** As returned by the API (JobAdTermsDto) — loose strings, read-only. */
export type JobTermsResponse = {
  requiredExperience: string | null
  requiredAgeMin: number | null
  requiredAgeMax: number | null
  requiredGender: string | null
  requiredSocialStatus: string | null
  requireNearResidence: boolean
  residenceGovernorate: string | null
  residenceArea: string | null
  computerSkillsNote: string | null
  languagesNote: string | null
  studentsAllowed: boolean
  workShifts: { shift: string; from: string | null; to: string | null }[]
  commissions: string | null
  socialInsurance: boolean
  healthInsurance: boolean
  annualRaise: string | null
  allowances: string | null
  transportProvided: boolean
  accommodationProvided: boolean
  weeklyOffDays: string[]
  otherDetails: string | null
}

/** The editable block (JobTermsSection). Text inputs are strings ('' = empty). */
export type JobTermsValue = {
  requiredExperience: ExperienceRangeCode | null
  requiredAgeMin: string
  requiredAgeMax: string
  /** null = "الاتنين". */
  requiredGender: RequirableGenderCode | null
  requiredSocialStatus: SocialStatusCode | null
  requireNearResidence: boolean
  residenceGovernorate: string
  residenceArea: string
  computerSkillsNote: string
  languagesNote: string
  studentsAllowed: boolean
  workShifts: WorkShiftValue[]
  commissions: string
  socialInsurance: boolean
  healthInsurance: boolean
  annualRaise: string
  allowances: string
  transportProvided: boolean
  accommodationProvided: boolean
  weeklyOffDays: WeekDayCode[]
  otherDetails: string
}

function isOneOf<T extends string>(list: readonly T[], value: string | null | undefined): value is T {
  return value != null && (list as readonly string[]).includes(value)
}

export function toJobTermsValue(terms?: JobTermsResponse | null): JobTermsValue {
  return {
    requiredExperience: isOneOf(EXPERIENCE_RANGES, terms?.requiredExperience) ? terms.requiredExperience : null,
    requiredAgeMin: terms?.requiredAgeMin?.toString() ?? '',
    requiredAgeMax: terms?.requiredAgeMax?.toString() ?? '',
    requiredGender: isOneOf(REQUIRABLE_GENDERS, terms?.requiredGender) ? terms.requiredGender : null,
    requiredSocialStatus: isOneOf(SOCIAL_STATUSES, terms?.requiredSocialStatus) ? terms.requiredSocialStatus : null,
    requireNearResidence: terms?.requireNearResidence ?? false,
    residenceGovernorate: terms?.residenceGovernorate ?? '',
    residenceArea: terms?.residenceArea ?? '',
    computerSkillsNote: terms?.computerSkillsNote ?? '',
    languagesNote: terms?.languagesNote ?? '',
    studentsAllowed: terms?.studentsAllowed ?? false,
    workShifts: (terms?.workShifts ?? []).flatMap((w) =>
      isOneOf(WORK_SHIFTS, w.shift) ? [{ shift: w.shift, from: w.from ?? '', to: w.to ?? '' }] : [],
    ),
    commissions: terms?.commissions ?? '',
    socialInsurance: terms?.socialInsurance ?? false,
    healthInsurance: terms?.healthInsurance ?? false,
    annualRaise: terms?.annualRaise ?? '',
    allowances: terms?.allowances ?? '',
    transportProvided: terms?.transportProvided ?? false,
    accommodationProvided: terms?.accommodationProvided ?? false,
    weeklyOffDays: (terms?.weeklyOffDays ?? []).filter((d): d is WeekDayCode => isOneOf(WEEK_DAYS, d)),
    otherDetails: terms?.otherDetails ?? '',
  }
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

/** Returns an i18n key (jobRequirements namespace) for the first problem, or null. Mirrors the
 *  backend's own checks so the user sees the reason before saving. */
export function validateJobTerms(value: JobTermsValue): string | null {
  const min = value.requiredAgeMin.trim()
  const max = value.requiredAgeMax.trim()
  for (const age of [min, max]) {
    if (age && (!/^\d+$/.test(age) || Number(age) < 15 || Number(age) > 80)) return 'terms.ageInvalid'
  }
  if (min && max && Number(min) > Number(max)) return 'terms.ageOrder'
  if (value.requireNearResidence && !value.residenceGovernorate) return 'terms.residenceGovernorateRequired'
  for (const w of value.workShifts) {
    if ((w.from && !TIME_PATTERN.test(w.from)) || (w.to && !TIME_PATTERN.test(w.to))) return 'terms.timeInvalid'
  }
  return null
}

const clean = (s: string) => (s.trim() ? s.trim() : null)

/** The request body's `terms` object (backend JobAdTermsInputDto). */
export function toJobTermsRequest(value: JobTermsValue, computerSkillsRequired: boolean) {
  return {
    requiredExperience: value.requiredExperience,
    requiredAgeMin: value.requiredAgeMin.trim() ? Number(value.requiredAgeMin) : null,
    requiredAgeMax: value.requiredAgeMax.trim() ? Number(value.requiredAgeMax) : null,
    requiredGender: value.requiredGender,
    requiredSocialStatus: value.requiredSocialStatus,
    requireNearResidence: value.requireNearResidence,
    residenceGovernorate: value.requireNearResidence ? clean(value.residenceGovernorate) : null,
    residenceArea: value.requireNearResidence ? clean(value.residenceArea) : null,
    computerSkillsNote: computerSkillsRequired ? clean(value.computerSkillsNote) : null,
    languagesNote: clean(value.languagesNote),
    studentsAllowed: value.studentsAllowed,
    workShifts: value.workShifts.map((w) => ({ shift: w.shift, from: clean(w.from), to: clean(w.to) })),
    commissions: clean(value.commissions),
    socialInsurance: value.socialInsurance,
    healthInsurance: value.healthInsurance,
    annualRaise: clean(value.annualRaise),
    allowances: clean(value.allowances),
    transportProvided: value.transportProvided,
    accommodationProvided: value.accommodationProvided,
    weeklyOffDays: value.weeklyOffDays,
    otherDetails: clean(value.otherDetails),
  }
}
export type JobTermsRequest = ReturnType<typeof toJobTermsRequest>
