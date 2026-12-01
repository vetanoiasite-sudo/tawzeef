import { httpClient } from '@/shared/api/httpClient'
import type { City } from '../types/cities.types'

export const citiesApi = {
  // Public, anonymous endpoint (api/cities) — a cascading governorate->city picker reads from
  // here instead of a frontend-hardcoded list, same reasoning as governoratesApi.
  list: (governorateId: string) => httpClient.get<City[]>('/api/cities', { query: { governorateId } }),
}
