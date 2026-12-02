import { z } from 'zod'
import { LANGUAGE_CODES, LANGUAGE_PROFICIENCY_LEVELS } from '@/shared/lib/jobRequirements'

const levelSchema = z.enum(LANGUAGE_PROFICIENCY_LEVELS)

export const createJobSeekerLanguageSchema = z
  .object({
    languageCode: z
      .union([z.literal(''), z.enum(LANGUAGE_CODES)])
      .refine((v) => v.length > 0, 'validation:required'),
    otherLanguageName: z.string().trim().max(100, 'validation:tooLong'),
    readingLevel: levelSchema,
    writingLevel: levelSchema,
    listeningLevel: levelSchema,
    speakingLevel: levelSchema,
  })
  .refine((v) => v.languageCode !== 'Other' || v.otherLanguageName.length > 0, {
    message: 'validation:required',
    path: ['otherLanguageName'],
  })
export type CreateJobSeekerLanguageFormValues = z.infer<typeof createJobSeekerLanguageSchema>
