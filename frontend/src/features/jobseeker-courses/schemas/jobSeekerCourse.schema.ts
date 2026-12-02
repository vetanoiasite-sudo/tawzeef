import { z } from 'zod'

export const createJobSeekerCourseSchema = z.object({
  title: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
  institution: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
  whatLearned: z.string().trim().max(2000, 'validation:tooLong').optional(),
  kind: z.enum(['Training', 'Certificate']),
  achievedMonth: z
    .string()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 12), 'validation:invalidNumber')
    .optional(),
  achievedYear: z
    .string()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1950 && Number(v) <= 2100), 'validation:invalidNumber')
    .optional(),
  grade: z.string().trim().max(200, 'validation:tooLong').optional(),
})
export type CreateJobSeekerCourseFormValues = z.infer<typeof createJobSeekerCourseSchema>
