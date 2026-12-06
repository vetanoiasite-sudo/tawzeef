import { httpClient } from '@/shared/api/httpClient'
import type { CommercialAdPlacement, PublicCommercialAd } from '../types/commercialAdsPublic.types'

export const commercialAdsPublicApi = {
  // Public, anonymous — api/commercial-ads/public?placement=... (peppy-greeting-lighthouse.md's
  // plan §4). The home slider shows the Homepage placement (free office banners removed 2026-12-06).
  listByPlacement: (placement: CommercialAdPlacement) =>
    httpClient.get<PublicCommercialAd[]>('/api/commercial-ads/public', { query: { placement } }),
}
