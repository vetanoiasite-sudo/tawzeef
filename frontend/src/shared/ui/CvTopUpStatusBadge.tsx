import clsx from 'clsx'
import type { CvTopUpStatus } from '@/shared/lib/cvTopUps'

const STATUS: Record<CvTopUpStatus, { label: string; className: string }> = {
  Pending: { label: 'مستني تأكيد المكتب', className: 'bg-warning/10 text-warning' },
  Paid: { label: 'اتأكد', className: 'bg-success/10 text-success' },
  Cancelled: { label: 'اتلغى', className: 'bg-surface-muted text-content-tertiary' },
  Rejected: { label: 'اترفض', className: 'bg-danger/10 text-danger' },
}

/** 2026-12-09: the state of a "see more CVs" request (shared/lib/cvTopUps). */
export function CvTopUpStatusBadge({ status }: { status: CvTopUpStatus }) {
  return (
    <span className={clsx('rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', STATUS[status].className)}>
      {STATUS[status].label}
    </span>
  )
}
