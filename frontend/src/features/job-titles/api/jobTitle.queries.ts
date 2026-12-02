import { useQuery } from '@tanstack/react-query'
import { jobTitleApi } from './jobTitle.api'
import { jobTitleKeys } from './jobTitle.keys'

/** Enabled only once a category is actually picked — same cascading pattern as useCities. */
export function useJobTitleOptions(categoryId: string | undefined) {
  return useQuery({
    queryKey: jobTitleKeys.options(categoryId ?? ''),
    queryFn: () => jobTitleApi.listOptions(categoryId!),
    enabled: !!categoryId,
    staleTime: 60_000,
  })
}

/** Enabled only when there's a saved title but no known category yet (jobTitle.api.ts's own doc
 * comment). */
export function useResolveJobTitleCategory(title: string | undefined) {
  return useQuery({
    queryKey: jobTitleKeys.resolveCategory(title ?? ''),
    queryFn: () => jobTitleApi.resolveCategory(title!),
    enabled: !!title,
    staleTime: 60_000,
  })
}
