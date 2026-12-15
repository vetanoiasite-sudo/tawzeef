import clsx from 'clsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useReviewQueue } from '../api/officeEmployerReview.queries'
import type { EmployerVerificationStatusCode } from '../types/officeEmployerReview.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { FilterChips } from '@/shared/ui/FilterChips'
import { StatusTag } from '@/shared/ui/StatusTag'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'
import { formatDate } from '@/shared/lib/arabicDates'
import { ExcelDownloadButton } from '@/shared/ui/ExcelDownloadButton'
import { ListSearchBox } from '@/shared/ui/ListSearchBox'

const COMPLAINT_THRESHOLD = 3

type StatusFilterValue = EmployerVerificationStatusCode | 'all'

const STATUS_FILTERS: StatusFilterValue[] = [
  'all',
  'Submitted',
  'UnderReview',
  'Approved',
  'Rejected',
  'Suspended',
  // 2026-12-15 (UX review): sign-ups that never reached the office had no chip of their own.
  'Draft',
]

const PAGE_SIZE = 20

export default function ReviewQueuePage() {
  const { t } = useTranslation('officeEmployerReview')
  // 2026-12-15 (UX review, product owner): the list opens on what still waits for the office;
  // "الكل" is one click away.
  const [verificationStatus, setVerificationStatus] = useState<
    EmployerVerificationStatusCode | undefined
  >('Submitted')
  const [pageIndex, setPageIndex] = useState(0)
  // 2026-12-15 (UX review): the list's search box — name, mobile, etc. (ListSearchBox).
  const [search, setSearch] = useState('')

  const { data, isLoading } = useReviewQueue({
    search,
    verificationStatus,
    pageIndex,
    pageSize: PAGE_SIZE,
  })

  function handleFilterChange(next: StatusFilterValue) {
    setVerificationStatus(next === 'all' ? undefined : next)
    setPageIndex(0)
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      {/* 2026-12-10: the whole list for the chosen status as Excel (all pages). */}
      <PageHeader
        title={t('queueTitle')}
        action={
          <ExcelDownloadButton
            path="/api/office/exports/employers"
            query={{ verificationStatus, search: search || undefined }}
          />
        }
      />

      <ListSearchBox
        id="employerSearch"
        placeholder="ابحث: اسم الشركة، المسئول، موبايل أو إيميل"
        onSearch={(value) => {
          setSearch(value)
          setPageIndex(0)
        }}
      />

      <FilterChips
        options={STATUS_FILTERS.map((status) => ({
          value: status,
          label: status === 'all' ? t('filterAll') : t(`status.${status}`),
        }))}
        value={verificationStatus ?? 'all'}
        onChange={handleFilterChange}
      />

      {isLoading && <LoadingState />}

      {!isLoading && data && data.items.length === 0 && <EmptyState message={t('emptyQueue')} />}

      {!isLoading && data && data.items.length > 0 && (
        <div className="flex flex-col gap-3">
          {data.items.map((row) => (
            <Link key={row.id} to={`/office/employers/${row.id}`}>
              <Card className="flex flex-wrap items-center justify-between gap-3 transition-colors duration-150 hover:border-primary">
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-text">{row.displayName}</span>
                  {row.city && <span className="text-sm text-text-muted">{row.city}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusTag
                    domain="employerVerification"
                    value={row.verificationStatus}
                    label={t(`status.${row.verificationStatus}`)}
                  />
                  <StatusTag
                    domain="employerCooperation"
                    value={row.cooperationStatus}
                    label={t(`cooperationStatus.${row.cooperationStatus}`)}
                  />
                  {/* 2026-12-15 (UX review): shown only when there is at least one — a "0" on every
                      row was noise. */}
                  {row.validComplaintCount > 0 && (
                    <span
                      className={clsx(
                        'text-sm font-medium',
                        row.validComplaintCount >= COMPLAINT_THRESHOLD
                          ? 'text-danger'
                          : 'text-text-muted',
                      )}
                    >
                      {t('columnComplaints')}: {row.validComplaintCount}
                    </span>
                  )}
                  <span className="text-sm text-text-muted">{formatDate(row.lastUpdatedAt)}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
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
