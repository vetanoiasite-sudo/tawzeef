import { useQuery } from '@tanstack/react-query'
import { commercialAdsPublicApi } from './commercialAdsPublic.api'
import type { CommercialAdPlacement } from '../types/commercialAdsPublic.types'

export function useCommercialAdsByPlacement(placement: CommercialAdPlacement) {
  return useQuery({
    queryKey: ['commercialAdsPublic', 'list', placement],
    queryFn: () => commercialAdsPublicApi.listByPlacement(placement),
    staleTime: 60_000,
  })
}
