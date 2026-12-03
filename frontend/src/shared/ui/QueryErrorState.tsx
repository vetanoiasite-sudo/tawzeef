import { Link } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { EmptyState } from './EmptyState'

/** Confirmed 2026-12-03 (audit 🟡): detail pages used to treat "no data" as "still loading", so an
 *  item that doesn't exist (deleted, wrong link, another office's) spun forever. Every detail page
 *  renders this when its query fails instead. */
export function queryErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'notFound') return 'العنصر ده مش موجود أو اتمسح.'
    if (error.kind === 'forbidden') return 'مش مسموح لك تشوف الصفحة دي.'
    if (error.messages[0]) return error.messages[0]
  }
  return 'حصلت مشكلة في التحميل. جرّب تاني بعد شوية.'
}

export function QueryErrorState({
  error,
  backTo,
  backLabel = 'رجوع',
}: {
  error: unknown
  backTo?: string
  backLabel?: string
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <EmptyState
        message={queryErrorMessage(error)}
        action={
          backTo ? (
            <Link to={backTo} className="text-sm font-medium text-primary hover:underline">
              {backLabel}
            </Link>
          ) : undefined
        }
      />
    </div>
  )
}
