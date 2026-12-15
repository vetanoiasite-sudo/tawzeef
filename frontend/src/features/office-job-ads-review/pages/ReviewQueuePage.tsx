import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useReviewQueue } from '../api/officeJobAdsReview.queries'
import { RefundModal } from '@/features/ad-refunds'
import { useAccess } from '@/shared/auth/useAccess'
import type {
  JobAdvertisementStatusCode,
  OfficeJobAdListItem,
} from '../types/officeJobAdsReview.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { FilterChips } from '@/shared/ui/FilterChips'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'
import { ExcelDownloadButton } from '@/shared/ui/ExcelDownloadButton'
import { ListSearchBox } from '@/shared/ui/ListSearchBox'

const PAGE_SIZE = 20
type StatusFilter = JobAdvertisementStatusCode | 'all'
const STATUS_FILTERS: JobAdvertisementStatusCode[] = [
  'SubmittedForReview',
  'UnderReview',
  'ApprovedAwaitingPayment',
  'Published',
  'Paused',
  'Rejected',
  'Closed',
  'Expired',
]

export default function ReviewQueuePage() {
  const { t } = useTranslation('officeJobAdsReview')
  // 2026-12-15 (UX review, product owner): the list opens on what still waits for the office;
  // "الكل" is one click away.
  const [status, setStatus] = useState<JobAdvertisementStatusCode | undefined>('SubmittedForReview')
  const [pageIndex, setPageIndex] = useState(0)
  // 2026-12-15 (UX review): the list's search box — name, mobile, etc. (ListSearchBox).
  const [search, setSearch] = useState('')
  const [refunding, setRefunding] = useState<OfficeJobAdListItem | null>(null)
  const { hasPermission } = useAccess()
  const canRefund = hasPermission('jobadvertisements.refund')

  const { data, isLoading } = useReviewQueue({ search, status, pageIndex, pageSize: PAGE_SIZE })

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      {/* 2026-12-10: the whole list for the chosen status as Excel (all pages). */}
      <PageHeader
        title={t('queueTitle')}
        action={
          <ExcelDownloadButton
            path="/api/office/exports/job-advertisements"
            query={{ status, search: search || undefined }}
          />
        }
      />

      <ListSearchBox
        id="jobAdSearch"
        placeholder="ابحث: اسم الوظيفة أو الشركة"
        onSearch={(value) => {
          setSearch(value)
          setPageIndex(0)
        }}
      />

      <FilterChips<StatusFilter>
        options={[
          { value: 'all', label: t('filterAll') },
          ...STATUS_FILTERS.map((s) => ({ value: s, label: t(`status.${s}`) })),
        ]}
        value={status ?? 'all'}
        onChange={(v) => {
          setStatus(v === 'all' ? undefined : v)
          setPageIndex(0)
        }}
      />

      {isLoading && <LoadingState />}

      {!isLoading && data && data.items.length === 0 && <EmptyState message={t('emptyQueue')} />}

      {!isLoading && data && data.items.length > 0 && (
        <div className="flex flex-col gap-3">
          {data.items.map((row) => (
            <Card key={row.id} className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="font-semibold text-text">{row.title}</p>
                <p className="text-xs text-text-muted">
                  {row.employerDisplayName ?? '—'} · {row.city ?? '—'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusTag
                  domain="advertisement"
                  value={row.status}
                  label={t(`status.${row.status}`)}
                />
                {row.isRefunded && (
                  <span className="rounded-full bg-danger/10 px-2.5 py-1 text-xs font-medium text-danger">
                    {t('refundedBadge')}
                  </span>
                )}
                {canRefund && row.isPaid && !row.isRefunded && row.paidAmount != null && (
                  <Button variant="danger" size="sm" onClick={() => setRefunding(row)}>
                    {t('refundAction')}
                  </Button>
                )}
                <Link to={`/office/job-advertisements/${row.id}`}>
                  <Button variant="ghost">{t('viewAction')}</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {refunding && (
        <RefundModal
          kind="Job"
          adId={refunding.id}
          adTitle={refunding.title}
          paidAmount={refunding.paidAmount ?? 0}
          currency={refunding.paidCurrency ?? 'EGP'}
          onClose={() => setRefunding(null)}
        />
      )}

      {data && (
        <Pagination
          pageIndex={pageIndex}
          totalPages={data.pagination.totalPages}
          onChange={setPageIndex}
        />
      )}
    </div>
  )
}
