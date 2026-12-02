import { httpClient } from '@/shared/api/httpClient'
import type { JobTitleCategory, JobTitleOption } from '../types/jobTitle.types'

export const jobTitleApi = {
  // Public, anonymous endpoints (api/job-titles/categories, api/job-titles/options) — same
  // reasoning as governoratesApi/citiesApi: a category->title cascade reads from here instead of
  // a frontend-hardcoded list.
  listCategories: () => httpClient.get<JobTitleCategory[]>('/api/job-titles/categories'),
  listOptions: (categoryId: string) =>
    httpClient.get<JobTitleOption[]>('/api/job-titles/options', { query: { categoryId } }),
}
