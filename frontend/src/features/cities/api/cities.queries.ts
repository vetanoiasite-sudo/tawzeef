import { useQuery } from '@tanstack/react-query'
import { citiesApi } from './cities.api'
import { citiesKeys } from './cities.keys'

/** Enabled only once a governorate is actually picked — same cascading pattern as any
 * parent-then-child dropdown. */
export function useCities(governorateId: string | undefined) {
  return useQuery({
    queryKey: citiesKeys.list(governorateId ?? ''),
    queryFn: () => citiesApi.list(governorateId!),
    enabled: !!governorateId,
    staleTime: 60_000,
  })
}
