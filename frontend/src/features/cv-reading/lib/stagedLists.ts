import { createJobSeekerLanguageSchema, type CreateJobSeekerLanguageFormValues } from '@/features/jobseeker-languages'
import { createJobSeekerCourseSchema, type CreateJobSeekerCourseFormValues } from '@/features/jobseeker-courses'
import { createJobSeekerExperienceSchema, type CreateJobSeekerExperienceFormValues } from '@/features/jobseeker-experiences'

export type StagedCourse = { values: CreateJobSeekerCourseFormValues; certificateFile: File | null }

export const isLanguageComplete = (v: CreateJobSeekerLanguageFormValues) => createJobSeekerLanguageSchema.safeParse(v).success
export const isCourseComplete = (v: CreateJobSeekerCourseFormValues) => createJobSeekerCourseSchema.safeParse(v).success
export const isExperienceComplete = (v: CreateJobSeekerExperienceFormValues) => createJobSeekerExperienceSchema.safeParse(v).success

/** True when any staged item still misses something its form requires (e.g. a CV experience
 * without a start date) — saving must wait until it's completed or removed. */
export function hasIncompleteItems(lists: {
  languages: CreateJobSeekerLanguageFormValues[]
  courses: StagedCourse[]
  experiences: CreateJobSeekerExperienceFormValues[]
}): boolean {
  return (
    lists.languages.some((l) => !isLanguageComplete(l)) ||
    lists.courses.some((c) => !isCourseComplete(c.values)) ||
    lists.experiences.some((e) => !isExperienceComplete(e))
  )
}
