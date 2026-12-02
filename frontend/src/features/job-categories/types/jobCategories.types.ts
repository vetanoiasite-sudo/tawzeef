/** Mirrors backend/src/Tawzeef.Application/Features/JobAdvertisements/JobAdvertisementDtos.cs's
 * JobCategoryDto/AssignJobCategoryDto — office-managed, platform-wide (JobCategory's doc comment). */

export type JobCategory = {
  id: string
  name: string
  displayOrder: number
}

/** POST /api/office/job-advertisements/{id}/category — the office confirms/changes the category
 * (and optional job title) the employer picked; always an existing category. */
export type AssignJobCategoryPayload = {
  categoryId: string
  requiredJobTitle: string | null
}
