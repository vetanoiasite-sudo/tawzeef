/** Mirrors backend/src/Tawzeef.Application/Features/JobSeekers/JobSeekerLanguageDtos.cs. */

import type { LanguageCode, LanguageProficiencyLevelCode } from '@/shared/lib/jobRequirements'

export type { LanguageProficiencyLevelCode } from '@/shared/lib/jobRequirements'

export type JobSeekerLanguage = {
  id: string
  languageCode: LanguageCode
  /** Only set when languageCode is 'Other'. */
  otherLanguageName: string | null
  readingLevel: LanguageProficiencyLevelCode
  writingLevel: LanguageProficiencyLevelCode
  listeningLevel: LanguageProficiencyLevelCode
  speakingLevel: LanguageProficiencyLevelCode
}

export type CreateJobSeekerLanguagePayload = {
  languageCode: LanguageCode
  /** Required when languageCode is 'Other', null otherwise. */
  otherLanguageName: string | null
  readingLevel: LanguageProficiencyLevelCode
  writingLevel: LanguageProficiencyLevelCode
  listeningLevel: LanguageProficiencyLevelCode
  speakingLevel: LanguageProficiencyLevelCode
}

export type UpdateJobSeekerLanguagePayload = CreateJobSeekerLanguagePayload

export { LANGUAGE_PROFICIENCY_LEVELS } from '@/shared/lib/jobRequirements'
