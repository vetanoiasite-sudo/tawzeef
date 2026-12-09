import { useState } from 'react'
import clsx from 'clsx'
import { ApiError } from '@/shared/api/types'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { useToast } from '@/shared/ui/useToast'
import { formatDateTime } from '@/shared/lib/arabicDates'
import { formatNumber } from '@/shared/lib/formatNumber'
import { describeTopUp, formatCvLimit as limitText, formatMoney as money } from '@/shared/lib/cvTopUps'
import { CvTopUpStatusBadge as TopUpStatusBadge } from '@/shared/ui/CvTopUpStatusBadge'
import { useCancelCvTopUp, useCvTopUps, useRequestCvTopUp } from '../api/employerJobAds.queries'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/**
 * 2026-12-09 (product owner): on a paid ad the company can see more CVs — upgrade to a higher
 * package (pays the difference, also gets the extra days) or buy extra CVs at the office's price.
 * The request waits for the office to confirm the payment; only then the ad's limit changes.
 */
export function CvTopUpCard({ adId }: { adId: string }) {
  const toast = useToast()
  const { data, isLoading } = useCvTopUps(adId)
  const request = useRequestCvTopUp(adId)
  const cancel = useCancelCvTopUp(adId)
  const [packageId, setPackageId] = useState<string | null>(null)
  const [count, setCount] = useState('5')

  if (isLoading || !data) return null
  const extraCount = Number(count)
  const extraValid = Number.isInteger(extraCount) && extraCount >= 1 && extraCount <= 500
  const selected = data.upgrades.find((u) => u.packageId === packageId) ?? null

  return (
    <section className="flex flex-col gap-4 rounded-md border border-brand/20 bg-brand-softer p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold text-text">عايز تشوف CVs أكتر؟</h2>
        <p className="text-sm text-text-muted">
          فتحت {formatNumber(data.cvViewsUsed)} من {limitText(data.cvViewLimit)}
        </p>
      </div>

      {data.pending ? (
        <div className="flex flex-col gap-2 rounded-md border border-warning/30 bg-warning/5 p-3">
          <p className="text-sm font-semibold text-text">
            طلبك مستني تأكيد المكتب: {describeTopUp(data.pending)} — المبلغ {money(data.pending.amount, data.pending.currency)}
          </p>
          <p className="text-sm text-text-muted">
            ادفع المبلغ للمكتب
            {data.officePaymentContactPhone && (
              <>
                {' '}(<bdi dir="ltr">{data.officePaymentContactPhone}</bdi>)
              </>
            )}
            ، وأول ما المكتب يأكّد السداد الزيادة هتتضاف على الإعلان على طول.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            loading={cancel.isPending}
            onClick={() => cancel.mutate(data.pending!.id, { onSuccess: () => toast.success('الطلب اتلغى.') })}
          >
            إلغاء الطلب
          </Button>
          {errorMessage(cancel.error) && <p className="text-sm text-danger">{errorMessage(cancel.error)}</p>}
        </div>
      ) : !data.canRequest ? (
        data.reason && <p className="text-sm text-text-muted">{data.reason}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.upgrades.length > 0 && (
            <div className="flex flex-col gap-2 rounded-md border border-border-primary bg-surface p-3">
              <p className="font-semibold text-text">ترقية الباقة</p>
              <p className="text-xs text-text-muted">بتدفع الفرق بين الباقتين بس، وبتاخد عدد الـ CVs والأيام بتاعة الباقة الأعلى.</p>
              <div role="radiogroup" aria-label="الباقة" className="flex flex-col gap-2">
                {data.upgrades.map((u) => (
                  <label
                    key={u.packageId}
                    aria-label={`${u.name} — ${limitText(u.cvViewLimit)} — تدفع الفرق ${money(u.amount, u.currency)}`}
                    className={clsx(
                      'flex cursor-pointer items-start gap-2 rounded-md border p-2.5 text-sm',
                      packageId === u.packageId ? 'border-brand bg-brand-soft' : 'border-border-primary',
                    )}
                  >
                    <input
                      type="radio"
                      name={`upgrade-${adId}`}
                      className="mt-1"
                      checked={packageId === u.packageId}
                      onChange={() => setPackageId(u.packageId)}
                    />
                    <span className="flex flex-col">
                      <span className="font-semibold text-text">{u.name}</span>
                      <span className="text-text-muted">
                        {limitText(u.cvViewLimit)}
                        {u.extraDays > 0 && ` · +${u.extraDays} يوم`}
                      </span>
                      <span className="font-semibold text-brand">تدفع الفرق: {money(u.amount, u.currency)}</span>
                    </span>
                  </label>
                ))}
              </div>
              <Button
                size="sm"
                className="self-start"
                disabled={!selected}
                loading={request.isPending && request.variables?.kind === 'PackageUpgrade'}
                onClick={() =>
                  selected &&
                  request.mutate(
                    { kind: 'PackageUpgrade', toPackageId: selected.packageId },
                    { onSuccess: () => toast.success('طلب الترقية اتبعت للمكتب.') },
                  )
                }
              >
                اطلب الترقية
              </Button>
            </div>
          )}

          {data.extraCvPrice != null && (
            <div className="flex flex-col gap-2 rounded-md border border-border-primary bg-surface p-3">
              <p className="font-semibold text-text">CVs زيادة</p>
              <p className="text-xs text-text-muted">سعر الـ CV الواحد {money(data.extraCvPrice, data.currency)}.</p>
              <TextInput
                id={`extra-cvs-${adId}`}
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                label="عدد الـ CVs"
                value={count}
                onChange={(e) => setCount(e.target.value)}
                error={count !== '' && !extraValid ? 'اكتب رقم من 1 لـ 500.' : undefined}
              />
              {extraValid && (
                <p className="text-sm font-semibold text-brand">الإجمالي: {money(extraCount * data.extraCvPrice, data.currency)}</p>
              )}
              <Button
                size="sm"
                className="self-start"
                disabled={!extraValid}
                loading={request.isPending && request.variables?.kind === 'ExtraCvs'}
                onClick={() =>
                  request.mutate(
                    { kind: 'ExtraCvs', extraCvCount: extraCount },
                    { onSuccess: () => toast.success('طلب الـ CVs الزيادة اتبعت للمكتب.') },
                  )
                }
              >
                اطلب
              </Button>
            </div>
          )}
        </div>
      )}
      {errorMessage(request.error) && <p className="text-sm text-danger">{errorMessage(request.error)}</p>}

      {data.history.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-brand/10 pt-3">
          <p className="text-xs font-semibold text-text-muted">طلبات سابقة</p>
          <ul className="flex flex-col gap-1.5">
            {data.history.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-text">
                  {describeTopUp(t)} — {money(t.amount, t.currency)}
                  <span className="text-xs text-text-muted"> · {formatDateTime(t.paidAt ?? t.requestedAt)}</span>
                  {t.rejectionReason && <span className="block text-xs text-danger">السبب: {t.rejectionReason}</span>}
                </span>
                <TopUpStatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
