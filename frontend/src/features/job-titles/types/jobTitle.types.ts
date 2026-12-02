/** Mirrors backend/src/Tawzeef.Application/Features/JobTitles/JobTitleDtos.cs. Categories are
 * the pre-existing `JobCategory` from `@/features/job-categories` (merged 2026-12-02) — only the
 * specific-title level lives here. */
export type JobTitleOption = {
  id: string
  categoryId: string
  name: string
  displayOrder: number
}
