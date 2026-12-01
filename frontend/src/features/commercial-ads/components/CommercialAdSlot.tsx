import { useEffect, useState } from 'react'
import { useCommercialAdsByPlacement } from '../api/commercialAdsPublic.queries'
import type { CommercialAdPlacement } from '../types/commercialAdsPublic.types'
import { env } from '@/shared/config/env'

const AUTO_ADVANCE_MS = 5000

/** A paid-placement slider, reused across the JobsSection and JobSeekerPages placements (the
 * Homepage placement merges with the free office banners into one carousel instead —
 * home/HomeAdCarousel.tsx, confirmed 2026-11-30 — since this component alone would stack as a
 * second block under the free banners there). peppy-greeting-lighthouse.md's plan §4. Renders
 * nothing if the placement has no published ad. */
export function CommercialAdSlot({ placement }: { placement: CommercialAdPlacement }) {
  const { data: ads } = useCommercialAdsByPlacement(placement)
  const [index, setIndex] = useState(0)
  const count = ads?.length ?? 0

  useEffect(() => {
    if (count <= 1) return
    const id = setInterval(() => setIndex((i) => (i + 1) % count), AUTO_ADVANCE_MS)
    return () => clearInterval(id)
  }, [count])

  if (!ads || ads.length === 0) return null

  return (
    <div className="relative aspect-[16/5] w-full overflow-hidden rounded-300 bg-surface-muted">
      {ads.map((ad, i) => {
        const img = (
          <img
            src={`${env.apiBaseUrl}${ad.imageUrl}`}
            alt=""
            className={
              'absolute inset-0 size-full object-cover transition-opacity duration-700 ' +
              (i === index ? 'opacity-100' : 'opacity-0')
            }
          />
        )
        return ad.clickThroughUrl ? (
          <a
            key={ad.id}
            href={ad.clickThroughUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={i === index ? '' : 'pointer-events-none'}
          >
            {img}
          </a>
        ) : (
          <div key={ad.id}>{img}</div>
        )
      })}

      {ads.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
          {ads.map((ad, i) => (
            <button
              key={ad.id}
              type="button"
              aria-label={`الإعلان ${i + 1}`}
              onClick={() => setIndex(i)}
              className={
                'h-1.5 rounded-full transition-[width,background-color] duration-200 ' +
                (i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/60')
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
