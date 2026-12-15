import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useCommercialAdsReviewQueue } from '../api/officeCommercialAdsReview.queries'
import { RefundModal } from '@/features/ad-refunds'
import { useAccess } from '@/shared/auth/useAccess'
import type {
  CommercialAdListItem,
  CommercialAdStatusCode,
} from '../types/officeCommercialAdsReview.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { FilterChips } from '@/shared/ui/FilterChips'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'
import { ListSearchBox } from '@/shared/ui/ListSearchBox'

const PAGE_SIZE = 20
type StatusFilter = CommercialAdStatusCode | 'all'
const STATUS_FILTERS: CommercialAdStatusCode[] = [
  'SubmittedForReview',
  'UnderReview',
  'ApprovedAwaitingPayment',
  'Published',
  'Paused',
  'Rejected',
  'Expired',
  'Closed',
]

export default function ReviewQueuePage() {
  const { t } = useTranslation('officeCommercialAdsReview')
  // 2026-12-15 (UX review, product owner): the list opens on what still waits for the office;
  // "الكل" is one click away.
  const [status, setStatus] = useState<CommercialAdStatusCode | undefined>('SubmittedForReview')
  const [pageIndex, setPageIndex] = useState(0)
  // 2026-12-15 (UX review): the list's search box — name, mobile, etc. (ListSearchBox).
  const [search, setSearch] = useState('')
  const [refunding, setRefunding] = useState<CommercialAdListItem | null>(null)
  const { hasPermission } = useAccess()
  const canRefund = hasPermission('commercialads.refund')

  const { data, isLoading } = useCommercialAdsReviewQueue({
    search,
    status,
    pageIndex,
    pageSize: PAGE_SIZE,
  })

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title={t('queueTitle')} />

      <ListSearchBox
        id="commercialAdSearch"
        placeholder="ابحث: عنوان الإعلان أو اسم المعلن/موبايله"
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
                <p className="text-xs text-text-muted">{row.advertiserDisplayName ?? '—'}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusTag
                  domain="commercialAd"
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
                <Link to={`/office/commercial-ads/${row.id}`}>
                  <Button variant="ghost">{t('viewAction')}</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {refunding && (
        <RefundModal
          kind="Commercial"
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
