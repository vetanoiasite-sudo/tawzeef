import { z } from 'zod'
import {
  CONSCRIPTION_REQUIREMENTS,
  DETAILED_CAREER_LEVELS,
  LANGUAGE_PROFICIENCY_LEVELS,
  MAX_REQUIRED_YEARS_OF_EXPERIENCE,
  REQUIRABLE_LANGUAGE_CODES,
  REQUIRED_CAREER_LEVELS,
  REQUIRED_EDUCATION_LEVELS,
} from '@/shared/lib/jobRequirements'

export const jobAdFormSchema = z.object({
  /** Which of the employer's own Approved offices this ad posts through — fixed once set on an
   * existing ad (JobAdvertisementService.UpdateAsync never changes it), only ever chosen on create. */
  officeId: z.string().min(1, 'validation:required'),
  /** Confirmed 2026-11-30: the employer picks the package while filling in the ad's own details —
   * not the office at payment-confirm time (same direction as commercial ads). */
  jobAdvertisementPackageId: z.string().min(1, 'validation:required'),
  title: z.string().trim().min(1, 'validation:required').max(200, 'validation:tooLong'),
  description: z.string().trim().max(4000, 'validation:tooLong'),
  workingHours: z.string().trim().max(100, 'validation:tooLong'),
  address: z.string().trim().max(300, 'validation:tooLong'),
  governorate: z.string().trim().max(100, 'validation:tooLong'),
  city: z.string().trim().max(100, 'validation:tooLong'),
  employmentType: z.union([z.literal(''), z.enum(['FullTime', 'PartTime', 'Contract'])]),
  salaryMin: z.union([z.literal(''), z.coerce.number().nonnegative('validation:invalid')]),
  salaryMax: z.union([z.literal(''), z.coerce.number().nonnegative('validation:invalid')]),
  vacancyCount: z.coerce.number().int().min(1, 'validation:invalid'),
  // Structured requirements — edited as one block by JobRequirementsSection; null = "غير ملزم".
  categoryId: z.string().min(1, 'jobRequirements:categoryRequired'),
  requiredJobTitle: z.string().nullable(),
  requiredCareerLevel: z.enum(REQUIRED_CAREER_LEVELS).nullable(),
  requiredDetailedCareerLevel: z.enum(DETAILED_CAREER_LEVELS).nullable(),
  requiredComputerSkills: z.boolean(),
  requiredEducationLevel: z.enum(REQUIRED_EDUCATION_LEVELS).nullable(),
  requiredMinYearsOfExperience: z.number().int().min(1).max(MAX_REQUIRED_YEARS_OF_EXPERIENCE).nullable(),
  requiredConscription: z.enum(CONSCRIPTION_REQUIREMENTS).nullable(),
  requiredLanguages: z
    .array(
      z.object({
        languageCode: z.enum(REQUIRABLE_LANGUAGE_CODES),
        minLevel: z.enum(LANGUAGE_PROFICIENCY_LEVELS),
      }),
    )
    .refine((langs) => new Set(langs.map((l) => l.languageCode)).size === langs.length, 'validation:invalid'),
})
export type JobAdFormValues = z.infer<typeof jobAdFormSchema>
