import { z } from 'zod'

export const jobSeekerProfileFormSchema = z.object({
  email: z.union([z.literal(''), z.email('validation:emailFormat')]),
  address: z.string().trim().max(300, 'validation:tooLong'),
  governorate: z.string().trim().max(100, 'validation:tooLong'),
  city: z.string().trim().max(100, 'validation:tooLong'),
  dateOfBirth: z.string(),
  education: z.string().trim().max(200, 'validation:tooLong'),
  yearsOfExperience: z
    .string()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) <= 80), 'validation:invalidNumber'),
  skills: z.string().trim().max(1000, 'validation:tooLong'),
  careerSummary: z.string().trim().max(2000, 'validation:tooLong'),
  jobTitle: z.string().trim().max(150, 'validation:tooLong'),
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
})
export type JobSeekerProfileFormValues = z.infer<typeof jobSeekerProfileFormSchema>
