import { z } from 'zod'

const levelSchema = z.enum(['Weak', 'Fair', 'Good', 'VeryGood', 'Excellent'])

export const createJobSeekerLanguageSchema = z.object({
  languageName: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
  readingLevel: levelSchema,
  writingLevel: levelSchema,
  listeningLevel: levelSchema,
  speakingLevel: levelSchema,
})
export type CreateJobSeekerLanguageFormValues = z.infer<typeof createJobSeekerLanguageSchema>
