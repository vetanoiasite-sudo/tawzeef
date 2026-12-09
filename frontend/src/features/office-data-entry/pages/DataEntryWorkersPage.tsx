import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useDataEntryWorkers } from '../api/officeDataEntry.queries'
import { useAccess } from '@/shared/auth/useAccess'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { StatusTag } from '@/shared/ui/StatusTag'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'
import { formatDate } from '@/shared/lib/arabicDates'

const PAGE_SIZE = 20

/** عمال الداتا إنتري (2026-12-08): every worker the office registered, any data-entry staff can
 * open any of them; shows who registered each one and who touched them last. */
export default function DataEntryWorkersPage() {
  const { t } = useTranslation('officeDataEntry')
  const { hasPermission } = useAccess()
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const { data, isLoading } = useDataEntryWorkers({ search: search.trim() || undefined, pageIndex, pageSize: PAGE_SIZE })

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader
        title={t('pageTitle')}
        action={
          hasPermission('dataentry.create') && (
            <Link to="/office/data-entry/new">
              <Button variant="primary">{t('registerWorker')}</Button>
            </Link>
          )
        }
      />
      <p className="-mt-3 text-sm text-content-secondary">{t('pageSubtitle')}</p>

      <TextInput
        id="workerSearch"
        label={t('searchLabel')}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          setPageIndex(0)
        }}
      />

      {isLoading && <LoadingState />}
      {!isLoading && data && data.items.length === 0 && <EmptyState message={t('emptyList')} />}

      {data && data.items.length > 0 && (
        <div className="flex flex-col gap-3">
          {data.items.map((w) => (
            <Link key={w.profileId} to={`/office/data-entry/workers/${w.profileId}`} className="block">
              <Card className="flex flex-col gap-2 transition-colors duration-150 hover:border-brand">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-semibold text-content-primary">{w.fullName}</p>
                  <span className="text-sm tabular-nums text-content-tertiary" dir="ltr">{w.nationalId}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-content-secondary">
                  <StatusTag domain="jobSeekerReview" value={w.reviewStatus} label={t(`reviewStatus.${w.reviewStatus}`)} />
                  {w.isEmployed && <span className="rounded-full bg-surface-muted px-2.5 py-1">{t('employed')}</span>}
                  <span>
                    {t('enteredBy')}: {w.enteredByName ?? '—'}
                  </span>
                  {w.lastActivityAt && (
                    <span>
                      · {t('lastActivity')}: {w.lastActivityByName ?? '—'} ({formatDate(w.lastActivityAt)})
                    </span>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {data && <Pagination pageIndex={pageIndex} totalPages={data.pagination.totalPages} onChange={setPageIndex} />}
    </div>
  )
}
