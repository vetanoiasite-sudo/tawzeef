import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import type { JobMatch } from '../types/publicJobs.types'

/** "مطابق X%" — only rendered for a logged-in job seeker (the API leaves the match fields null
 * otherwise). `showDetail` adds the "مطابق X من Y شروط" line under the badge. */
export function MatchBadge({
  match,
  showDetail = false,
  className,
}: {
  match: JobMatch
  showDetail?: boolean
  className?: string
}) {
  const { t } = useTranslation('jobRequirements')
  if (match.matchPercent == null) return null

  const percent = Math.round(match.matchPercent)
  const detail =
    match.matchedConditions != null && match.totalConditions != null
      ? t('matchDetail', { matched: match.matchedConditions, total: match.totalConditions })
      : undefined

  return (
    <div className={clsx('flex flex-col items-start gap-1', className)}>
      <span
        title={detail}
        className={clsx(
          'inline-flex items-center rounded-full px-3 py-1 text-[13px] font-bold',
          percent >= 70 ? 'bg-success/10 text-success' : 'bg-brand-soft text-brand',
        )}
      >
        {t('matchBadge', { percent })}
      </span>
      {showDetail && detail && <span className="text-xs text-text-muted">{detail}</span>}
    </div>
  )
}
