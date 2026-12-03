import { z } from 'zod'

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Mirrors JobSeekerExperienceService.ValidateDates on the backend — dates feed years of
 * experience in job matching, so nonsense is rejected here too. `isCurrent` (confirmed
 * 2026-12-03) = "still working here": no end date, counted up to today. */
export const createJobSeekerExperienceSchema = z
  .object({
    companyName: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
    jobTitle: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
    responsibilities: z.string().trim().max(2000, 'validation:tooLong').optional(),
    startDate: z.string().trim().min(1, 'validation:required'),
    isCurrent: z.boolean(),
    endDate: z.string().trim().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.startDate && v.startDate > today()) {
      ctx.addIssue({ code: 'custom', message: 'validation:dateInFuture', path: ['startDate'] })
    }
    if (v.isCurrent) return
    if (!v.endDate) {
      ctx.addIssue({ code: 'custom', message: 'validation:required', path: ['endDate'] })
      return
    }
    if (v.startDate && v.endDate < v.startDate) {
      ctx.addIssue({ code: 'custom', message: 'validation:endDateBeforeStartDate', path: ['endDate'] })
    } else if (v.endDate > today()) {
      ctx.addIssue({ code: 'custom', message: 'validation:dateInFuture', path: ['endDate'] })
    }
  })
export type CreateJobSeekerExperienceFormValues = z.infer<typeof createJobSeekerExperienceSchema>

/** Form values → API payload: an ongoing job sends no end date at all. */
export function toExperiencePayload(values: CreateJobSeekerExperienceFormValues) {
  return {
    companyName: values.companyName,
    jobTitle: values.jobTitle,
    responsibilities: values.responsibilities || undefined,
    startDate: values.startDate,
    endDate: values.isCurrent ? undefined : values.endDate || undefined,
  }
}
