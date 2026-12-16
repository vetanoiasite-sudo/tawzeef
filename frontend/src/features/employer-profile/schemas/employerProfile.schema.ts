import { z } from 'zod'
import { egyptianMobileSchema } from '@/shared/lib/egyptianMobile'

export const employerProfileFormSchema = z.object({
  // 2026-12-16 (product owner): place and activity are required (EmployerRequiredFields on the server).
  businessActivity: z.string().trim().min(2, 'validation:required').max(200, 'validation:tooLong'),
  address: z.string().trim().min(3, 'validation:required').max(300, 'validation:tooLong'),
  governorate: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
  city: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
  companyEmail: z.union([z.literal(''), z.email('validation:emailFormat')]),
  companyPhone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\+?[0-9]{8,15}$/.test(v), 'validation:phoneFormat'),
  representativeName: z.string().trim().max(200, 'validation:tooLong'),
  representativeRole: z.string().trim().max(100, 'validation:tooLong'),
  // 2026-12-03 (product owner): business type decides the extra documents; website optional;
  // recruitment officer name + phone required, email optional.
  businessType: z.enum(['Other', 'Pharmacy', 'Shop']),
  website: z.string().trim().max(300, 'validation:tooLong'),
  hiringContactName: z.string().trim().min(2, 'validation:required').max(200, 'validation:tooLong'),
  // 2026-12-15: a person's mobile — Egyptian only (shared/lib/egyptianMobile.ts).
  hiringContactPhone: egyptianMobileSchema,
  hiringContactEmail: z.union([z.literal(''), z.email('validation:emailFormat')]),
})
export type EmployerProfileFormValues = z.infer<typeof employerProfileFormSchema>
