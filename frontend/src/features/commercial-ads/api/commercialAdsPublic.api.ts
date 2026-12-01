import { httpClient } from '@/shared/api/httpClient'
import type { CommercialAdPlacement, PublicCommercialAd } from '../types/commercialAdsPublic.types'

export const commercialAdsPublicApi = {
  // Public, anonymous — api/commercial-ads/public?placement=... (peppy-greeting-lighthouse.md's
  // plan §4). Separate from the free homeBanners feature (api/banners) — different concept, same
  // page can show both.
  listByPlacement: (placement: CommercialAdPlacement) =>
    httpClient.get<PublicCommercialAd[]>('/api/commercial-ads/public', { query: { placement } }),
}
