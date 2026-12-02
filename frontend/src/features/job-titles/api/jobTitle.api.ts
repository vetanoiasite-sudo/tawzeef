import { httpClient } from '@/shared/api/httpClient'
import type { JobTitleOption } from '../types/jobTitle.types'

export const jobTitleApi = {
  // Public, anonymous endpoint — same reasoning as governoratesApi/citiesApi: a category->title
  // cascade reads from here instead of a frontend-hardcoded list. Categories themselves come from
  // @/features/job-categories (merged 2026-12-02 — see jobTitle.types.ts's own doc comment).
  listOptions: (categoryId: string) =>
    httpClient.get<JobTitleOption[]>('/api/job-titles/options', { query: { categoryId } }),
}
