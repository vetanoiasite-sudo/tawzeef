import { z } from 'zod'

export const createJobSeekerExperienceSchema = z
  .object({
    companyName: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
    jobTitle: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
    responsibilities: z.string().trim().max(2000, 'validation:tooLong').optional(),
    startDate: z.string().trim().min(1, 'validation:required'),
    endDate: z.string().trim().min(1, 'validation:required'),
  })
  .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, {
    message: 'validation:endDateBeforeStartDate',
    path: ['endDate'],
  })
export type CreateJobSeekerExperienceFormValues = z.infer<typeof createJobSeekerExperienceSchema>
