import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { useOfficeAccountsPayments, useOfficeAccountsSummary } from '../api/officeAccounts.queries'
import type { AccountsPaymentListItem } from '../types/officeAccounts.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { OldPriceBadge } from '@/shared/ui/OldPriceBadge'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { formatDate, formatDateTime, formatTime } from '@/shared/lib/arabicDates'
import { formatNumber } from '@/shared/lib/formatNumber'
import { ExcelDownloadButton } from '@/shared/ui/ExcelDownloadButton'

const PAGE_SIZE = 20
const MONTH_NAMES_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]

const now = new Date()

/** The signed number sits in its own left-to-right island so the minus always shows right before
 * the digits in this right-to-left page; the currency word stays outside it. */
function Money({ amount, currency }: { amount: number; currency: string }) {
  const sign = amount < 0 ? '−' : ''
  return (
    <>
      <bdi dir="ltr">{sign}{formatNumber(Math.abs(amount))}</bdi>{' '}
      {currency === 'EGP' ? 'جنيه' : currency}
    </>
  )
}

/** الحسابات المالية (2026-12-08) — every money movement of the office: job-ad and commercial-ad
 * payments in, refunds out (red, minus sign, deducted from the totals), for a month or one day of
 * it, with who did each one. Office-scoped server-side. */
export default function OfficeAccountsPage() {
  const { t } = useTranslation('officeAccounts')
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [day, setDay] = useState<number | undefined>(undefined)
  const [employerName, setEmployerName] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const preview = useFilePreview()

  const { data, isLoading } = useOfficeAccountsPayments({
    year,
    month,
    day,
    employerName: employerName || undefined,
    pageIndex,
    pageSize: PAGE_SIZE,
  })
  const { data: summary } = useOfficeAccountsSummary(year, month, day)
  const currency = summary?.currency ?? 'EGP'
  const daysInMonth = new Date(year, month, 0).getDate()
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1

  function shiftMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1)
    setYear(d.getFullYear())
    setMonth(d.getMonth() + 1)
    setDay(undefined)
    setPageIndex(0)
  }

  function kindLabel(item: AccountsPaymentListItem) {
    if (item.kind === 'Refund') return t(`refundOf.${item.adKind}`)
    // 2026-12-09: which top-up — the upgraded-to package or how many extra CVs.
    if (item.kind === 'CvTopUp')
      return `${t('kind.CvTopUp')} — ${item.extraCvCount ? `${item.extraCvCount} CV` : `ترقية إلى ${item.packageName ?? 'باقة أعلى'}`}`
    return t(`kind.${item.kind}`)
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      {/* 2026-12-10: the chosen month/day (and name search) as Excel, with a totals sheet. */}
      <PageHeader
        title={t('pageTitle')}
        action={
          <ExcelDownloadButton
            path="/api/office/exports/accounts"
            query={{ year, month, day, employerName: employerName || undefined }}
          />
        }
      />

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => shiftMonth(-1)}>
              {t('previousMonth')}
            </Button>
            <span className="min-w-[110px] text-center font-semibold text-content-primary">
              {MONTH_NAMES_AR[month - 1]} {year}
            </span>
            <Button variant="secondary" size="sm" onClick={() => shiftMonth(1)}>
              {t('nextMonth')}
            </Button>
          </div>
          <div className="flex items-end gap-2">
            <Select
              id="accountsDay"
              label={t('dayFilterLabel')}
              value={day ?? ''}
              onChange={(e) => {
                setDay(e.target.value ? Number(e.target.value) : undefined)
                setPageIndex(0)
              }}
            >
              <option value="">{t('wholeMonth')}</option>
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d} {MONTH_NAMES_AR[month - 1]}
                </option>
              ))}
            </Select>
            {isCurrentMonth && day !== now.getDate() && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDay(now.getDate())
                  setPageIndex(0)
                }}
              >
                {t('today')}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col rounded-200 bg-surface-muted p-3">
            <span className="text-sm text-content-tertiary">{t('totalInLabel')}</span>
            <span className="text-lg font-bold text-content-primary"><Money amount={summary?.totalIn ?? 0} currency={currency} /></span>
            <span className="text-xs text-content-tertiary">{t('paymentsCount', { count: summary?.paymentsCount ?? 0 })}</span>
          </div>
          <div className="flex flex-col rounded-200 bg-danger/5 p-3">
            <span className="text-sm text-content-tertiary">{t('totalRefundedLabel')}</span>
            <span className="text-lg font-bold text-danger"><Money amount={-(summary?.totalRefunded ?? 0)} currency={currency} /></span>
            <span className="text-xs text-content-tertiary">{t('refundsCount', { count: summary?.refundsCount ?? 0 })}</span>
          </div>
          <div className="flex flex-col rounded-200 bg-brand-soft p-3">
            <span className="text-sm text-content-tertiary">{t('netLabel')}</span>
            <span className="text-lg font-bold text-brand"><Money amount={summary?.totalAmount ?? 0} currency={currency} /></span>
          </div>
        </div>
      </Card>

      <TextInput
        id="employerNameFilter"
        label={t('employerNameFilterLabel')}
        value={employerName}
        onChange={(e) => {
          setEmployerName(e.target.value)
          setPageIndex(0)
        }}
      />

      {isLoading && <LoadingState />}

      {!isLoading && data && data.items.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && data && data.items.length > 0 && (
        <>
          {/* Real table from sm (640px) up — one card per row below that. */}
          <Card className="hidden overflow-x-auto p-0 sm:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border-primary bg-surface-muted text-content-tertiary">
                  <th className="px-4 py-3 text-start font-semibold">{t('columnType')}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t('columnEmployer')}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t('columnRecordedBy')}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t('columnDate')}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t('columnAmount')}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t('columnReceipt')}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => {
                  const isRefund = item.kind === 'Refund'
                  return (
                    <tr key={`${item.kind}-${item.id}`} className={clsx('border-b border-border-primary last:border-b-0', isRefund && 'bg-danger/5')}>
                      <td className="px-4 py-3">
                        <span className={clsx('text-xs font-semibold', isRefund ? 'text-danger' : 'text-content-secondary')}>{kindLabel(item)}</span>
                        <p className="mt-0.5 max-w-[220px] truncate text-xs text-content-tertiary">{item.adTitle}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-content-primary">{item.employerDisplayName || '—'}</td>
                      <td className="px-4 py-3 text-content-secondary">{item.recordedByName || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {item.paidAt ? (
                          <>
                            <span className="block text-content-primary">{formatDate(item.paidAt)}</span>
                            <span className="block text-xs text-content-tertiary">{formatTime(item.paidAt)}</span>
                          </>
                        ) : '—'}
                      </td>
                      <td className={clsx('px-4 py-3 font-bold', isRefund ? 'text-danger' : 'text-content-primary')}>
                        <span className="whitespace-nowrap"><Money amount={item.amount} currency={item.currency} /></span>
                        {isRefund && item.refundPercent != null && (
                          <div className="mt-1 text-xs font-medium">{item.refundPercent}%</div>
                        )}
                        {item.isOldPrice && (
                          <div className="mt-1">
                            <OldPriceBadge currentPrice={item.currentPackagePrice} currency={item.currency} />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Button variant="secondary" size="sm" onClick={() => void preview.open(item.receiptUrl)}>
                          {isRefund ? t('viewTransferAction') : t('viewReceiptAction')}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>

          <div className="flex flex-col gap-3 sm:hidden">
            {data.items.map((item) => {
              const isRefund = item.kind === 'Refund'
              return (
                <Card key={`${item.kind}-${item.id}`} className={clsx('flex flex-col gap-2', isRefund && 'border-danger/30 bg-danger/5')}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={clsx('text-xs font-semibold', isRefund ? 'text-danger' : 'text-content-secondary')}>{kindLabel(item)}</span>
                    <span className={clsx('whitespace-nowrap font-bold', isRefund ? 'text-danger' : 'text-content-primary')}>
                      <Money amount={item.amount} currency={item.currency} />
                    </span>
                  </div>
                  <span className="font-semibold text-content-primary">{item.employerDisplayName || '—'}</span>
                  <span className="truncate text-xs text-content-tertiary">{item.adTitle}</span>
                  {item.isOldPrice && <OldPriceBadge currentPrice={item.currentPackagePrice} currency={item.currency} />}
                  <div className="flex justify-between text-sm text-content-secondary">
                    <span>{t('columnRecordedBy')}</span>
                    <span>{item.recordedByName || '—'}</span>
                  </div>
                  <div className="flex justify-between text-sm text-content-tertiary">
                    <span>{t('columnDate')}</span>
                    <span>{item.paidAt ? formatDateTime(item.paidAt) : '—'}</span>
                  </div>
                  <Button variant="secondary" size="sm" className="self-start" onClick={() => void preview.open(item.receiptUrl)}>
                    {isRefund ? t('viewTransferAction') : t('viewReceiptAction')}
                  </Button>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {data && <Pagination pageIndex={pageIndex} totalPages={data.pagination.totalPages} onChange={setPageIndex} />}

      {preview.error && <p className="text-sm text-danger">{preview.error}</p>}
      {preview.preview && <FilePreviewModal preview={preview.preview} onClose={preview.close} />}
    </div>
  )
}
