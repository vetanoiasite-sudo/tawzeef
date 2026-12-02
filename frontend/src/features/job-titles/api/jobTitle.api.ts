import { httpClient } from '@/shared/api/httpClient'
import type { JobTitleOption } from '../types/jobTitle.types'

export const jobTitleApi = {
  // Public, anonymous endpoint — same reasoning as governoratesApi/citiesApi: a category->title
  // cascade reads from here instead of a frontend-hardcoded list. Categories themselves come from
  // @/features/job-categories (merged 2026-12-02 — see jobTitle.types.ts's own doc comment).
  listOptions: (categoryId: string) =>
    httpClient.get<JobTitleOption[]>('/api/job-titles/options', { query: { categoryId } }),
  // Confirmed 2026-12-02: a profile saved before this cascade existed has a plain free-text
  // jobTitle and no stored category — this re-links it automatically when the saved text happens
  // to exactly match a seeded title (JobTitleService.ResolveCategoryAsync's own doc comment).
  resolveCategory: (title: string) =>
    httpClient.get<string | null>('/api/job-titles/resolve-category', { query: { title } }),
}
