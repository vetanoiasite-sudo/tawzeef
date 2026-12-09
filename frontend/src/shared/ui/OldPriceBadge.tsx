import { formatNumber } from '@/shared/lib/formatNumber'

/** Confirmed 2026-12-03 (product owner): an ad keeps the package price it was created with, so a
 * payment can be lower/higher than the package's price today — marked "سعر قديم" wherever the
 * office looks at payments, with today's price next to it. */
export function OldPriceBadge({ currentPrice, currency }: { currentPrice: number | null | undefined; currency: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-warning"
      title={currentPrice != null ? `السعر الحالي للباقة: ${formatNumber(currentPrice)} ${currency}` : undefined}
    >
      سعر قديم
      {currentPrice != null && (
        <span className="ms-1 font-normal">(الحالي {formatNumber(currentPrice)} {currency})</span>
      )}
    </span>
  )
}
