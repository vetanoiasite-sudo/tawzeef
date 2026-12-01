import { useEffect, useMemo, useState } from 'react'
import { useHomeBanners } from '../api/homeBanners.queries'
import { useCommercialAdsByPlacement } from '@/features/commercial-ads'
import { env } from '@/shared/config/env'

const AUTO_ADVANCE_MS = 5000

type Slide = { id: string; imageUrl: string; clickThroughUrl?: string | null }

/** The home page's single ad carousel — merges the office-authored free banners
 * (home/homeBanners.api.ts) with paid commercial ads (commercial-ads/, Homepage placement) into
 * one rotating slider instead of two separate blocks stacked under each other (confirmed
 * 2026-11-30, real bug report: two stacked blocks read as broken, not as "two kinds of ads" — a
 * visitor doesn't care which system a slide came from). Renders nothing if neither source has
 * anything. */
export function HomeAdCarousel() {
  const { data: banners } = useHomeBanners()
  const { data: ads } = useCommercialAdsByPlacement('Homepage')
  const slides: Slide[] = useMemo(() => [...(banners ?? []), ...(ads ?? [])], [banners, ads])
  const count = slides.length

  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (count <= 1) return
    const id = setInterval(() => setIndex((i) => (i + 1) % count), AUTO_ADVANCE_MS)
    return () => clearInterval(id)
  }, [count])

  // A slide can disappear mid-visit (an ad expires, a banner gets paused) — keep index in range
  // instead of pointing past the end of a now-shorter list.
  useEffect(() => {
    if (index >= count && count > 0) setIndex(0)
  }, [count, index])

  if (count === 0) return null

  return (
    <section className="w-full px-4 py-10 sm:px-8 xl:px-16 2xl:px-24">
      <div className="relative mx-auto aspect-[16/5] w-full max-w-5xl overflow-hidden rounded-300 bg-surface-muted">
        {slides.map((slide, i) => {
          const img = (
            <img
              src={`${env.apiBaseUrl}${slide.imageUrl}`}
              alt=""
              className={
                'absolute inset-0 size-full object-cover transition-opacity duration-700 ' +
                (i === index ? 'opacity-100' : 'opacity-0')
              }
            />
          )
          return slide.clickThroughUrl ? (
            <a
              key={slide.id}
              href={slide.clickThroughUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={i === index ? '' : 'pointer-events-none'}
            >
              {img}
            </a>
          ) : (
            <div key={slide.id}>{img}</div>
          )
        })}

        {count > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`الشريحة ${i + 1}`}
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
    </section>
  )
}
