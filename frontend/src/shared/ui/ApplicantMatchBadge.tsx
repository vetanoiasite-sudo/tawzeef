import clsx from 'clsx'

/**
 * 2026-12-09 (product owner): how well an applicant fits the ad — the same rules that rank jobs
 * for the job seeker (JobMatchCalculator on the server). Shown to the company (owner and staff)
 * and the office; the applicant lists are sorted by it.
 */
export function ApplicantMatchBadge({
  percent,
  matched,
  total,
  className,
}: {
  percent: number | null | undefined
  matched?: number | null
  total?: number | null
  className?: string
}) {
  if (percent == null) return null
  const tone =
    percent >= 75
      ? 'border-success/30 bg-success/10 text-success'
      : percent >= 50
        ? 'border-brand/20 bg-brand-soft text-brand'
        : 'border-warning/30 bg-warning/10 text-warning'
  return (
    <span className={clsx('inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-200 border px-2.5 py-1', tone, className)}>
      <span className="text-sm font-bold">مطابق {percent}%</span>
      {matched != null && total != null && (
        <span className="text-xs font-medium opacity-80">
          ({matched} من {total} {total === 1 ? 'شرط' : 'شروط'})
        </span>
      )}
    </span>
  )
}
