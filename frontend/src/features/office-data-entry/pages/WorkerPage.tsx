import { Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { useIsMutating } from '@tanstack/react-query'
import clsx from 'clsx'
import { useApplyForWorkers, useDataEntryWorker, useWorkerRecommendedJobs } from '../api/officeDataEntry.queries'
import { JobSeekerSubjectProvider } from '@/shared/jobSeekerSubject'
import { useAccess } from '@/shared/auth/useAccess'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { JobCard } from '@/features/public-jobs'
import { JobSeekerProfilePageLazy } from '@/features/jobseeker-profile'
import { MyLanguagesPageLazy } from '@/features/jobseeker-languages'
import { MyCoursesPageLazy } from '@/features/jobseeker-courses'
import { MyExperiencesPageLazy } from '@/features/jobseeker-experiences'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Pagination } from '@/shared/ui/Pagination'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { formatDateTime } from '@/shared/lib/arabicDates'

type Tab = 'profile' | 'languages' | 'courses' | 'experiences' | 'jobs' | 'history'
const TABS: Tab[] = ['profile', 'languages', 'courses', 'experiences', 'jobs', 'history']

/** A worker's page (2026-12-08). The data tabs are the job seeker's own pages, rendered for this
 * worker through JobSeekerSubjectProvider — the same forms, validation and saving, just through the
 * office's worker endpoints (every save is logged with who did it). Plus the jobs that fit them
 * (by match %) with an apply button, and the who-did-what history. */
export default function WorkerPage() {
  const { t } = useTranslation('officeDataEntry')
  const { id } = useParams<{ id: string }>()
  const workerId = id ?? ''
  const [tab, setTab] = useState<Tab>('profile')
  const { hasPermission } = useAccess()
  const canEdit = hasPermission('dataentry.edit')
  const { data: worker, isLoading, error, refetch } = useDataEntryWorker(workerId)

  // Every save on this page (profile, documents, languages, …, apply) is logged server-side and
  // may change the review status — re-read the worker once the saves settle, so the header and
  // the history tab never show stale data.
  const mutating = useIsMutating()
  const wasMutating = useRef(false)
  useEffect(() => {
    if (wasMutating.current && mutating === 0) void refetch()
    wasMutating.current = mutating > 0
  }, [mutating, refetch])

  if (error) return <QueryErrorState error={error} backTo="/office/data-entry" />
  if (isLoading || !worker) return <LoadingState />

  const visibleTabs = TABS.filter((tb) => canEdit || tb === 'jobs' || tb === 'history')
  const activeTab = visibleTabs.includes(tab) ? tab : visibleTabs[0]

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">
      <Link to="/office/data-entry" className="text-sm font-medium text-primary hover:underline">
        {t('backToList')}
      </Link>

      <Card className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="text-xl font-bold text-content-primary">{worker.fullName}</h1>
          <StatusTag domain="jobSeekerReview" value={worker.reviewStatus} label={t(`reviewStatus.${worker.reviewStatus}`)} />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-content-secondary">
          <span>
            {t('nationalId')}: <span className="tabular-nums" dir="ltr">{worker.nationalId}</span>
          </span>
          <span>
            {t('mobile')}: <span dir="ltr">{worker.mobileNumber}</span>
          </span>
          <span>
            {t('enteredBy')}: {worker.enteredByName ?? '—'}
          </span>
        </div>
      </Card>

      <div role="tablist" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {visibleTabs.map((tb) => (
          <button
            key={tb}
            type="button"
            role="tab"
            aria-selected={activeTab === tb}
            onClick={() => setTab(tb)}
            className={clsx(
              'h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors',
              activeTab === tb ? 'bg-brand text-white' : 'bg-surface-muted text-content-secondary hover:bg-brand-soft hover:text-brand',
            )}
          >
            {t(`tabs.${tb}`)}
          </button>
        ))}
      </div>

      <JobSeekerSubjectProvider workerId={workerId}>
        <div className="-mx-4 sm:-mx-6">
          <Suspense fallback={<LoadingState />}>
            {activeTab === 'profile' && <JobSeekerProfilePageLazy />}
            {activeTab === 'languages' && <MyLanguagesPageLazy />}
            {activeTab === 'courses' && <MyCoursesPageLazy />}
            {activeTab === 'experiences' && <MyExperiencesPageLazy />}
          </Suspense>
        </div>
      </JobSeekerSubjectProvider>

      {activeTab === 'jobs' && <RecommendedJobs workerId={workerId} canApply={hasPermission('dataentry.apply')} />}

      {activeTab === 'history' && (
        <Card className="flex flex-col gap-0 p-0">
          {worker.activities.length === 0 && <p className="p-4 text-sm text-content-secondary">{t('historyEmpty')}</p>}
          <ol>
            {worker.activities.map((a, i) => (
              <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-primary px-4 py-3 text-sm last:border-b-0">
                <span className="text-content-primary">
                  <span className="font-semibold">{a.byName ?? '—'}</span> {a.action}
                </span>
                <span className="text-xs text-content-tertiary">{formatDateTime(a.at)}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  )
}

function RecommendedJobs({ workerId, canApply }: { workerId: string; canApply: boolean }) {
  const { t } = useTranslation('officeDataEntry')
  const toast = useToast()
  const [pageIndex, setPageIndex] = useState(0)
  const { data, isLoading } = useWorkerRecommendedJobs(workerId, pageIndex)
  const apply = useApplyForWorkers()

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-content-secondary">{t('recommendedHint')}</p>
      {isLoading && <LoadingState />}
      {data && data.items.length === 0 && <EmptyState message={t('recommendedEmpty')} />}
      {data?.items.map((job) => (
        <div key={job.id} className="flex flex-col gap-2">
          <JobCard job={job} />
          {canApply && (
            <Button
              variant="secondary"
              size="sm"
              className="self-start"
              loading={apply.isPending && apply.variables?.jobAdvertisementId === job.id}
              onClick={() =>
                apply.mutate(
                  { jobAdvertisementId: job.id, workerIds: [workerId] },
                  {
                    onSuccess: (results) => {
                      const r = results[0]
                      if (r?.status === 'Applied') toast.success(t('result.Applied'))
                      else toast.error(r?.message ?? t(`result.${r?.status ?? 'Failed'}`))
                    },
                    onError: (err) => toast.error((err instanceof ApiError ? err.messages[0] : undefined) ?? t('result.Failed')),
                  },
                )
              }
            >
              {t('applyForWorker')}
            </Button>
          )}
        </div>
      ))}
      {data && <Pagination pageIndex={pageIndex} totalPages={data.pagination.totalPages} onChange={setPageIndex} />}
    </section>
  )
}
