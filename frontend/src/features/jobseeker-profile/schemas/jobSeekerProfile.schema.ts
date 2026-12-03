import { z } from 'zod'
import { GENDERS } from '@/shared/lib/jobRequirements'

export const jobSeekerProfileFormSchema = z.object({
  email: z.union([z.literal(''), z.email('validation:emailFormat')]),
  address: z.string().trim().max(300, 'validation:tooLong'),
  governorate: z.string().trim().max(100, 'validation:tooLong'),
  city: z.string().trim().max(100, 'validation:tooLong'),
  dateOfBirth: z.string(),
  // Optional so a legacy profile without one can still save; conscription applies to males only.
  gender: z.union([z.literal(''), z.enum(GENDERS)]),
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
  socialStatus: z.union([z.literal(''), z.enum(['Single', 'Married', 'MarriedWithDependents'])]),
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
})
export type JobSeekerProfileFormValues = z.infer<typeof jobSeekerProfileFormSchema>
