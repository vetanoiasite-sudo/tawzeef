import { z } from 'zod'
import { GENDERS } from '@/shared/lib/jobRequirements'
import {
  requireConscription,
  requireDateOfBirth,
  requireEducation,
  requireJobData,
} from '@/shared/lib/jobSeekerRequiredFields'

// 2026-12-08: the same required fields as registration (shared/lib/jobSeekerRequiredFields.ts) —
// an older profile missing any of them must complete them on its next save. Skills and the
// summary stay optional (the form warns instead).
export const jobSeekerProfileFormSchema = z.object({
  // UI-only: a worker registered by office data entry may have no email of their own.
  isOfficeEntered: z.boolean().optional(),
  // UI-only: the detailed career level is required only for the engineering category.
  isEngineeringCategory: z.boolean().optional(),
  email: z.union([z.literal(''), z.email('validation:emailFormat')]),
  address: z.string().trim().min(1, 'validation:required').max(300, 'validation:tooLong'),
  governorate: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
  city: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
  dateOfBirth: z.string(),
  gender: z.union([z.literal(''), z.enum(GENDERS)]).refine((v) => v.length > 0, 'validation:required'),
  education: z.string().trim().max(200, 'validation:tooLong'),
  yearsOfExperience: z
    .string()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) <= 40), 'validation:invalidNumber'),
  skills: z.string().trim().max(1000, 'validation:tooLong'),
  careerSummary: z.string().trim().max(2000, 'validation:tooLong'),
  // UI-only (drives the category->title cascade and the detailedCareerLevel gating below) — never
  // sent to the backend, which only stores the resolved jobTitle string.
  jobTitleCategoryId: z.string().optional(),
  jobTitle: z.string().trim().min(1, 'validation:required').max(150, 'validation:tooLong'),
  socialStatus: z
    .union([z.literal(''), z.enum(['Single', 'Married', 'MarriedWithDependents'])])
    .refine((v) => v.length > 0, 'validation:required'),
  conscriptionStatus: z.union([z.literal(''), z.enum(['Completed', 'Exempted', 'Deferred'])]),
  conscriptionServiceRating: z.union([
    z.literal(''),
    z.enum(['Acceptable', 'Good', 'VeryGood', 'Excellent']),
  ]),
  conscriptionExemptionReason: z.string().trim().max(300, 'validation:tooLong'),
  hasComputerSkills: z.boolean(),
  computerSkillsDetail: z.string().trim().max(500, 'validation:tooLong'),
  careerLevel: z.union([
    z.literal(''),
    z.enum(['Student', 'Experienced', 'Manager', 'SeniorManagement', 'Unspecified']),
  ]),
  detailedCareerLevel: z.union([
    z.literal(''),
    z.enum([
      'Intern',
      'Junior',
      'MidLevel',
      'Senior',
      'TeamLead',
      'SectionHead',
      'Manager',
      'Consultant',
    ]),
  ]),
  educationLevel: z.union([
    z.literal(''),
    z.enum(['Basic', 'Intermediate', 'PostIntermediate', 'Higher', 'Postgraduate']),
  ]),
  basicEducationStage: z.union([z.literal(''), z.enum(['Primary', 'Preparatory', 'Secondary'])]),
  intermediateEducationTrack: z.union([
    z.literal(''),
    z.enum(['Industrial', 'Commercial', 'Agricultural', 'Hotel']),
  ]),
  postIntermediateType: z.union([z.literal(''), z.enum(['Diploma5Years', 'InstituteOrCollege2Years'])]),
  postIntermediateDetail: z.string().trim().max(200, 'validation:tooLong'),
  facultyName: z.string().trim().max(200, 'validation:tooLong'),
  specialization: z.string().trim().max(200, 'validation:tooLong'),
  university: z.string().trim().max(200, 'validation:tooLong'),
  graduationYear: z
    .string()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1950 && Number(v) <= 2100), 'validation:invalidNumber'),
}).superRefine((v, ctx) => {
  if (!v.isOfficeEntered && !v.email.trim())
    ctx.addIssue({ code: 'custom', message: 'validation:required', path: ['email'] })
  requireDateOfBirth(ctx, v.dateOfBirth)
  requireConscription(ctx, v)
  requireJobData(ctx, v)
  requireEducation(ctx, v)
})
export type JobSeekerProfileFormValues = z.infer<typeof jobSeekerProfileFormSchema>
