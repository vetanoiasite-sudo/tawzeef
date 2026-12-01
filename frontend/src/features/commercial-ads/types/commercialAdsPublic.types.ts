/** Mirrors backend/src/Tawzeef.Domain/Common/CommercialAdPlacement.cs and
 * Features/CommercialAds/CommercialAdDtos.cs' PublicCommercialAdDto. */

export type CommercialAdPlacement = 'JobsSection' | 'Homepage' | 'JobSeekerPages'

export type PublicCommercialAd = {
  id: string
  imageUrl: string
  clickThroughUrl: string | null
}
