import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { useApplyForWorkers, useDataEntryWorkers } from '../api/officeDataEntry.queries'
import type { ApplyForWorkerResult } from '../types/officeDataEntry.types'
import { ApiError } from '@/shared/api/types'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'

/**
 * "تقديم لعامل" (2026-12-08): every worker the office registered, multi-select — name on one side,
 * national ID quietly on the other. A worker who can't apply to this ad (already applied, profile
 * not approved yet, employed) is shown greyed out with the reason. After submitting, each worker's
 * own result is listed.
 */
export function ApplyForWorkersModal({
  jobAdvertisementId,
  jobTitle,
  onClose,
}: {
  jobAdvertisementId: string
  jobTitle: string
  onClose: () => void
}) {
  const { t } = useTranslation('officeDataEntry')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [results, setResults] = useState<ApplyForWorkerResult[] | null>(null)
  const { data, isLoading } = useDataEntryWorkers({
    search: search.trim() || undefined,
    jobAdvertisementId,
    pageIndex: 0,
    pageSize: 200,
  })
  const apply = useApplyForWorkers()

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const workers = data?.items ?? []
  const eligible = workers.filter((w) => !w.applyBlockedReason)
  const allEligibleSelected = eligible.length > 0 && eligible.every((w) => selected.includes(w.profileId))

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  const error = apply.error instanceof ApiError ? apply.error.messages[0] : apply.error ? t('result.Failed') : null

  return (
    <>
      <button type="button" aria-label={t('close')} className="fixed inset-0 z-40 cursor-default bg-black/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="apply-workers-title" className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="flex max-h-full w-full max-w-lg flex-col gap-4 rounded-300 border border-border-primary bg-surface p-5 shadow-[0_0_32px_rgba(0,0,0,0.18)]">
          <div className="flex flex-col gap-1">
            <h2 id="apply-workers-title" className="text-lg font-bold text-content-primary">{t('applyModalTitle')}</h2>
            <p className="text-sm text-content-secondary">{jobTitle}</p>
          </div>

          {!results && (
            <>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('applySearch')}
                aria-label={t('applySearch')}
                className="h-11 rounded-200 border border-border-primary bg-white px-3 text-sm text-content-primary outline-none focus:border-brand"
              />

              {eligible.length > 1 && (
                <label className="flex items-center gap-2 text-sm font-medium text-content-secondary">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={allEligibleSelected}
                    onChange={() => setSelected(allEligibleSelected ? [] : eligible.map((w) => w.profileId))}
                  />
                  {t('selectAll')}
                </label>
              )}

              <ul className="-mx-1 flex min-h-[120px] flex-col overflow-y-auto px-1" style={{ maxHeight: '50vh' }}>
                {isLoading && <LoadingState />}
                {!isLoading && workers.length === 0 && <li className="p-3 text-sm text-content-secondary">{t('emptyList')}</li>}
                {workers.map((w) => {
                  const blocked = w.applyBlockedReason
                  const checked = selected.includes(w.profileId)
                  return (
                    <li key={w.profileId}>
                      <label
                        className={clsx(
                          'flex min-h-[52px] items-center gap-3 rounded-200 px-3 py-2 transition-colors',
                          blocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer hover:bg-brand-soft/50',
                          checked && 'bg-brand-soft/60',
                        )}
                      >
                        <input
                          type="checkbox"
                          className="size-4 shrink-0 accent-primary"
                          checked={checked}
                          disabled={!!blocked}
                          onChange={() => toggle(w.profileId)}
                        />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate font-medium text-content-primary">{w.fullName}</span>
                          {blocked && <span className="text-xs text-content-tertiary">{t(`blocked.${blocked}`)}</span>}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums tracking-wide text-content-tertiary" dir="ltr">
                          {w.nationalId}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>

              {error && <p className="text-sm text-danger">{error}</p>}

              <div className="flex gap-2">
                <Button
                  variant="primary"
                  disabled={selected.length === 0 || apply.isPending}
                  loading={apply.isPending}
                  loadingText="جارِ التقديم..."
                  onClick={() =>
                    apply.mutate({ jobAdvertisementId, workerIds: selected }, { onSuccess: (r) => setResults(r) })
                  }
                >
                  {selected.length === 0 ? t('applyNoneSelected') : t('applySelected', { count: selected.length })}
                </Button>
                <Button variant="secondary" onClick={onClose}>
                  {t('cancel')}
                </Button>
              </div>
            </>
          )}

          {results && (
            <>
              <ul className="flex flex-col gap-1 overflow-y-auto" style={{ maxHeight: '50vh' }}>
                {results.map((r) => (
                  <li key={r.workerId} className="flex items-center justify-between gap-3 rounded-200 bg-surface-muted px-3 py-2 text-sm">
                    <span className="truncate font-medium text-content-primary">{r.fullName || '—'}</span>
                    <span className={clsx('shrink-0 font-semibold', r.status === 'Applied' ? 'text-success' : 'text-danger')}>
                      {t(`result.${r.status}`)}
                    </span>
                  </li>
                ))}
              </ul>
              <Button variant="primary" className="self-start" onClick={onClose}>
                {t('applyDone')}
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
