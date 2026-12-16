import { z } from 'zod'
import { egyptianMobileSchema } from '@/shared/lib/egyptianMobile'
import { GENDERS } from '@/shared/lib/jobRequirements'
import {
  requireConscription,
  requireDateOfBirth,
  requireEducation,
  requireJobData,
} from '@/shared/lib/jobSeekerRequiredFields'

// 2026-12-15 (UX review, product owner): Egyptian mobile only — shared/lib/egyptianMobile.ts.
// The backend applies the same rule and stores the number as "01XXXXXXXXX".
const phoneSchema = egyptianMobileSchema

/** 2026-12-16: the same rule the backend enforces (InfrastructureDI's Identity options + the
 * letter validator) — at least 8 characters with a letter and a digit, Arabic or English. */
export const newPasswordSchema = z
  .string()
  .min(8, 'validation:passwordTooShort')
  .regex(/\p{L}/u, 'validation:passwordNeedsLetter')
  .regex(/\p{Nd}/u, 'validation:passwordNeedsDigit')

export const requestOtpSchema = z.object({
  phoneNumber: phoneSchema,
})
export type RequestOtpFormValues = z.infer<typeof requestOtpSchema>

export const requestEmailOtpSchema = z.object({
  email: z.email('validation:emailFormat'),
})
export type RequestEmailOtpFormValues = z.infer<typeof requestEmailOtpSchema>

export const verifyOtpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, 'validation:otpCodeFormat'),
})
export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>

// Egyptian national ID: exactly 14 digits (AuthDtos.cs RegisterJobSeekerDto.NationalId).
const nationalIdSchema = z
  .string()
  .trim()
  .regex(/^\d{14}$/, 'validation:nationalIdFormat')

// Confirmed 2026-12-02 (خطوات التسجيل لطالب العمل.docx): step 5 "بيانات الحساب" splits into two
// registration-wizard steps — "البيانات الشخصية" (this schema: the account/security essentials
// plus the doc's personal-attribute items) and "البيانات الوظيفية" (jobSeekerJobDataSchema below).
// Email is collected and verified by the earlier email-OTP step (EmailStep/OtpStep), not here.
// Confirmed 2026-11-24: a job seeker may submit to several offices (or all of them) at
// registration, not just one — see OfficeMultiSelect.
export const jobSeekerPersonalDataSchema = z
  .object({
    // Confirmed 2026-12-02: the doc explicitly notes this name must be in Arabic (it comes off
    // the national ID card) — a soft hint under the field, not a hard regex, since a strict
    // Arabic-only pattern would wrongly reject a legitimate mixed-script name.
    fullName: z.string().trim().min(2, 'validation:required').max(200, 'validation:tooLong'),
    nationalId: nationalIdSchema,
    mobileNumber: phoneSchema,
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'validation:required'),
    // No Zod .default() here — RHF's own defaultValues already seeds these as []/false, and a
    // Zod-level default would make the schema's input/output types diverge (officeIds optional on
    // input, required on output), which breaks useForm<JobSeekerPersonalDataFormValues>'s single
    // type parameter (confirmed 2026-11-24, caught by `tsc -b`, the project's real typecheck
    // command — bare `tsc --noEmit` on the root tsconfig.json no-ops since it has an empty
    // "files": []).
    officeIds: z.array(z.string()),
    allOffices: z.boolean(),
    // 2026-12-08: everything below is required (shared/lib/jobSeekerRequiredFields.ts) —
    // conscription only for men, its rating/reason only for the matching status.
    governorate: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
    city: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
    address: z.string().trim().min(1, 'validation:required').max(300, 'validation:tooLong'),
    dateOfBirth: z.string(),
    gender: z.union([z.literal(''), z.enum(GENDERS)]).refine((v) => v.length > 0, 'validation:required'),
    socialStatus: z
      .union([z.literal(''), z.enum(['Single', 'Married', 'MarriedWithDependents'])])
      .refine((v) => v.length > 0, 'validation:required'),
    conscriptionStatus: z.union([z.literal(''), z.enum(['Completed', 'Exempted', 'Deferred'])]),
    conscriptionServiceRating: z.union([z.literal(''), z.enum(['Acceptable', 'Good', 'VeryGood', 'Excellent'])]),
    conscriptionExemptionReason: z.string().trim().max(300, 'validation:tooLong').optional(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'validation:passwordMismatch',
    path: ['confirmPassword'],
  })
  .refine((v) => v.allOffices || v.officeIds.length > 0, {
    message: 'validation:required',
    path: ['officeIds'],
  })
  .superRefine((v, ctx) => {
    requireDateOfBirth(ctx, v.dateOfBirth)
    requireConscription(ctx, v)
  })
export type JobSeekerPersonalDataFormValues = z.infer<typeof jobSeekerPersonalDataSchema>

// "البيانات الوظيفية" — the doc's computer-skills/career-level/job-title items. Languages and
// courses are repeatable lists, staged separately (not plain form fields), same pattern as
// DocumentsStageStep's staged files.
export const jobSeekerJobDataSchema = z.object({
  // UI-only (drives the category->title cascade and the detailedCareerLevel gating below) — never
  // sent to the backend, which only stores the resolved jobTitle string.
  jobTitleCategoryId: z.string().optional(),
  // UI-only: set by JobDataStep when the chosen category is engineering, so the detailed level
  // (only shown then) becomes required.
  isEngineeringCategory: z.boolean().optional(),
  jobTitle: z.string().trim().min(1, 'validation:required').max(150, 'validation:tooLong'),
  // 2026-12-08: optional — JobDataStep warns before finishing without them.
  skills: z.string().trim().max(1000, 'validation:tooLong').optional(),
  careerSummary: z.string().trim().max(2000, 'validation:tooLong').optional(),
  hasComputerSkills: z.boolean(),
  computerSkillsDetail: z.string().trim().max(500, 'validation:tooLong').optional(),
  careerLevel: z.union([z.literal(''), z.enum(['Student', 'Experienced', 'Manager', 'SeniorManagement', 'Unspecified'])]),
  detailedCareerLevel: z.union([
    z.literal(''),
    z.enum(['Intern', 'Junior', 'MidLevel', 'Senior', 'TeamLead', 'SectionHead', 'Manager', 'Consultant']),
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
  postIntermediateDetail: z.string().trim().max(200, 'validation:tooLong').optional(),
  facultyName: z.string().trim().max(200, 'validation:tooLong').optional(),
  specialization: z.string().trim().max(200, 'validation:tooLong').optional(),
  university: z.string().trim().max(200, 'validation:tooLong').optional(),
  graduationYear: z
    .string()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1950 && Number(v) <= 2100), 'validation:invalidNumber')
    .optional(),
}).superRefine((v, ctx) => {
  requireJobData(ctx, v)
  requireEducation(ctx, v)
})
export type JobSeekerJobDataFormValues = z.infer<typeof jobSeekerJobDataSchema>

// Confirmed 2026-11-24: employer registration mirrors job-seeker registration exactly, office
// choice included — see jobSeekerPersonalDataSchema's doc comment just above for why there's no
// Zod .default() on officeIds/allOffices.
export const employerDetailsSchema = z
  .object({
    representativeName: z
      .string()
      .trim()
      .min(2, 'validation:required')
      .max(200, 'validation:tooLong'),
    mobileNumber: phoneSchema,
    legalName: z.string().trim().min(2, 'validation:required').max(250, 'validation:tooLong'),
    displayName: z.string().trim().min(2, 'validation:required').max(250, 'validation:tooLong'),
    // 2026-12-03: optional website/page; recruitment officer name + phone required, email optional.
    website: z.string().trim().max(300, 'validation:tooLong'),
    // 2026-12-16 (product owner): the company's place and activity are required.
    businessActivity: z.string().trim().min(2, 'validation:required').max(200, 'validation:tooLong'),
    governorate: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
    city: z.string().trim().min(1, 'validation:required').max(100, 'validation:tooLong'),
    address: z.string().trim().min(3, 'validation:required').max(300, 'validation:tooLong'),
    hiringContactName: z.string().trim().min(2, 'validation:required').max(200, 'validation:tooLong'),
    hiringContactPhone: phoneSchema,
    hiringContactEmail: z.union([z.literal(''), z.email('validation:emailFormat')]),
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'validation:required'),
    officeIds: z.array(z.string()),
    allOffices: z.boolean(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'validation:passwordMismatch',
    path: ['confirmPassword'],
  })
  .refine((v) => v.allOffices || v.officeIds.length > 0, {
    message: 'validation:required',
    path: ['officeIds'],
  })
export type EmployerDetailsFormValues = z.infer<typeof employerDetailsSchema>

// Advertiser registration — no LegalName (not a company-vetting flow, just an identity + optional
// representative), otherwise mirrors employerDetailsSchema exactly (same office-choice reasoning).
export const advertiserDetailsSchema = z
  .object({
    displayName: z.string().trim().min(2, 'validation:required').max(250, 'validation:tooLong'),
    representativeName: z.string().trim().max(200, 'validation:tooLong').optional(),
    mobileNumber: phoneSchema,
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'validation:required'),
    officeIds: z.array(z.string()),
    allOffices: z.boolean(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'validation:passwordMismatch',
    path: ['confirmPassword'],
  })
  .refine((v) => v.allOffices || v.officeIds.length > 0, {
    message: 'validation:required',
    path: ['officeIds'],
  })
export type AdvertiserDetailsFormValues = z.infer<typeof advertiserDetailsSchema>

// 2026-12-16: confirm field added — a typo here locked a new staff member out on day one.
export const acceptInvitePasswordSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'validation:required'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'validation:passwordMismatch',
    path: ['confirmPassword'],
  })
export type AcceptInvitePasswordFormValues = z.infer<typeof acceptInvitePasswordSchema>

// Email for JobSeeker/Employer, phone for OfficeAdmin/OfficeStaff/SuperAdmin — the one login
// screen serves both, so this only checks non-empty and leaves the actual format to the backend
// (AuthDtos.cs LoginDto's doc comment).
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'validation:required'),
  password: z.string().min(1, 'validation:required'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

// Forgot-password flow — step 1 (request a code) reuses requestEmailOtpSchema above, and step 2
// (verify it) reuses verifyOtpSchema; this is just the final new-password step.
export const resetPasswordSchema = z
  .object({
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, 'validation:required'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'validation:passwordMismatch',
    path: ['confirmPassword'],
  })
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
