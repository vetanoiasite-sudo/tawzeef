import type { z } from 'zod'

/**
 * Confirmed 2026-12-08 (product owner): a job seeker fills in everything required while
 * registering — the registration wizard and the profile form share these conditional rules, and
 * the backend refuses to send an incomplete profile to an office (JobSeekerRequiredFields.cs, same
 * list). Skills, career summary, languages, experiences and courses stay optional — the forms only
 * warn about them (OptionalFieldsWarning).
 */

type Ctx = z.RefinementCtx

function need(ctx: Ctx, ok: boolean, path: string) {
  if (!ok) ctx.addIssue({ code: 'custom', message: 'validation:required', path: [path] })
}

const filled = (v: string | undefined | null) => !!v && v.trim().length > 0

/** Today as yyyy-mm-dd (local), for a date input's max and the "not in the future" check. */
export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function requireDateOfBirth(ctx: Ctx, dateOfBirth: string | undefined) {
  if (!filled(dateOfBirth)) need(ctx, false, 'dateOfBirth')
  else if (dateOfBirth! > todayIso()) ctx.addIssue({ code: 'custom', message: 'validation:dateInFuture', path: ['dateOfBirth'] })
}

/** Men only: the status, then the rating (served) or the reason (exempted). */
export function requireConscription(
  ctx: Ctx,
  v: { gender?: string; conscriptionStatus?: string; conscriptionServiceRating?: string; conscriptionExemptionReason?: string },
) {
  if (v.gender !== 'Male') return
  need(ctx, filled(v.conscriptionStatus), 'conscriptionStatus')
  if (v.conscriptionStatus === 'Completed') need(ctx, filled(v.conscriptionServiceRating), 'conscriptionServiceRating')
  if (v.conscriptionStatus === 'Exempted') need(ctx, filled(v.conscriptionExemptionReason), 'conscriptionExemptionReason')
}

/** Category, title and level; the detailed level only when it's shown (engineering). */
export function requireJobData(
  ctx: Ctx,
  v: { jobTitleCategoryId?: string; careerLevel?: string; detailedCareerLevel?: string; isEngineeringCategory?: boolean },
) {
  need(ctx, filled(v.jobTitleCategoryId), 'jobTitleCategoryId')
  need(ctx, filled(v.careerLevel), 'careerLevel')
  if (v.isEngineeringCategory) need(ctx, filled(v.detailedCareerLevel), 'detailedCareerLevel')
}

/** The level, then exactly the sub-fields the form shows for that level. */
export function requireEducation(
  ctx: Ctx,
  v: {
    educationLevel?: string
    basicEducationStage?: string
    intermediateEducationTrack?: string
    postIntermediateType?: string
    postIntermediateDetail?: string
    facultyName?: string
    specialization?: string
    university?: string
    graduationYear?: string
  },
) {
  need(ctx, filled(v.educationLevel), 'educationLevel')
  switch (v.educationLevel) {
    case 'Basic':
      need(ctx, filled(v.basicEducationStage), 'basicEducationStage')
      break
    case 'Intermediate':
      need(ctx, filled(v.intermediateEducationTrack), 'intermediateEducationTrack')
      break
    case 'PostIntermediate':
      need(ctx, filled(v.postIntermediateType), 'postIntermediateType')
      need(ctx, filled(v.postIntermediateDetail), 'postIntermediateDetail')
      break
    case 'Higher':
    case 'Postgraduate':
      need(ctx, filled(v.facultyName), 'facultyName')
      need(ctx, filled(v.specialization), 'specialization')
      need(ctx, filled(v.university), 'university')
      need(ctx, filled(v.graduationYear), 'graduationYear')
      break
    case undefined:
    default:
      break // no level chosen yet — already reported above
  }
}
