/** Mirrors backend/src/Tawzeef.Application/Features/JobSeekers/JobSeekerLanguageDtos.cs. */

export type LanguageProficiencyLevelCode = 'Weak' | 'Fair' | 'Good' | 'VeryGood' | 'Excellent'

export type JobSeekerLanguage = {
  id: string
  languageName: string
  readingLevel: LanguageProficiencyLevelCode
  writingLevel: LanguageProficiencyLevelCode
  listeningLevel: LanguageProficiencyLevelCode
  speakingLevel: LanguageProficiencyLevelCode
}

export type CreateJobSeekerLanguagePayload = {
  languageName: string
  readingLevel: LanguageProficiencyLevelCode
  writingLevel: LanguageProficiencyLevelCode
  listeningLevel: LanguageProficiencyLevelCode
  speakingLevel: LanguageProficiencyLevelCode
}

export type UpdateJobSeekerLanguagePayload = CreateJobSeekerLanguagePayload

export const LANGUAGE_PROFICIENCY_LEVELS: LanguageProficiencyLevelCode[] = [
  'Weak',
  'Fair',
  'Good',
  'VeryGood',
  'Excellent',
]
