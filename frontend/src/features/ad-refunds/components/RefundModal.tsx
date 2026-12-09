import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adRefundsApi } from '../api/adRefunds.api'
import type { AdKind, RefundMode } from '../types/adRefunds.types'
import { ApiError } from '@/shared/api/types'
import { Button } from '@/shared/ui/Button'
import { useToast } from '@/shared/ui/useToast'
import { formatNumber } from '@/shared/lib/formatNumber'

const ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'

function formatMoney(value: number, currency: string) {
  return `${formatNumber(value)} ${currency === 'EGP' ? 'جنيه' : currency}`
}

/**
 * Refund window (confirmed 2026-12-08): all of the payment, or part of it as an amount or a
 * percentage — while typing it shows exactly how much goes back — plus the transfer image. The ad
 * closes once the refund is saved. Opened from the ad's card in the office list and from its
 * detail page. Every ad/accounts query is refreshed afterwards so the list, the detail page and the
 * accounts table all show the refund.
 */
export function RefundModal({
  kind,
  adId,
  adTitle,
  paidAmount,
  currency,
  onClose,
}: {
  kind: AdKind
  adId: string
  adTitle: string
  paidAmount: number
  currency: string
  onClose: () => void
}) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<RefundMode>('Full')
  const [rawValue, setRawValue] = useState('')
  const [file, setFile] = useState<File | null>(null)

  const refund = useMutation({
    mutationFn: adRefundsApi.refund,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['officeJobAdsReview'] })
      void queryClient.invalidateQueries({ queryKey: ['officeCommercialAdsReview'] })
      void queryClient.invalidateQueries({ queryKey: ['officeAccounts'] })
      toast.success('تم تسجيل الاسترداد وقفل الإعلان.')
      onClose()
    },
  })

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !refund.isPending) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose, refund.isPending])

  const value = Number(rawValue)
  const valueValid = rawValue.trim() !== '' && Number.isFinite(value) && value > 0
  let refundAmount: number | null = null
  let valueError: string | null = null
  if (mode === 'Full') refundAmount = paidAmount
  else if (mode === 'Amount') {
    if (valueValid && value > paidAmount) valueError = `المبلغ أكبر من المدفوع (${formatMoney(paidAmount, currency)}).`
    else if (valueValid) refundAmount = Math.round(value * 100) / 100
  } else {
    if (valueValid && value > 100) valueError = 'النسبة مينفعش تزيد عن 100%.'
    else if (valueValid) refundAmount = Math.round(paidAmount * value) / 100
  }

  const canSubmit = refundAmount !== null && refundAmount > 0 && !valueError && file !== null && !refund.isPending
  const error = refund.error instanceof ApiError ? refund.error.messages[0] : refund.error ? 'حصلت مشكلة، جرّب تاني.' : null

  const modes: { value: RefundMode; label: string }[] = [
    { value: 'Full', label: 'المبلغ كله' },
    { value: 'Amount', label: 'جزء — بالمبلغ' },
    { value: 'Percent', label: 'جزء — بالنسبة' },
  ]

  return (
    <>
      <button type="button" aria-label="إغلاق" className="fixed inset-0 z-40 cursor-default bg-black/40" onClick={() => !refund.isPending && onClose()} />
      <div role="dialog" aria-modal="true" aria-labelledby="refund-title" className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <form
          className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-auto rounded-300 border border-border-primary bg-surface p-5 shadow-[0_0_32px_rgba(0,0,0,0.18)]"
          onSubmit={(e) => {
            e.preventDefault()
            if (!canSubmit || !file) return
            refund.mutate({ kind, adId, payload: { mode, value: mode === 'Full' ? undefined : value, file } })
          }}
        >
          <div className="flex flex-col gap-1">
            <h2 id="refund-title" className="text-lg font-bold text-content-primary">استرداد فلوس الإعلان</h2>
            <p className="text-sm text-content-secondary">{adTitle}</p>
            <p className="text-sm text-content-secondary">
              المدفوع: <span className="font-semibold text-content-primary">{formatMoney(paidAmount, currency)}</span>
            </p>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-semibold text-content-primary">هيترجع قد إيه؟</legend>
            <div className="grid grid-cols-3 gap-2">
              {modes.map((m) => (
                <label
                  key={m.value}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-200 border px-2 text-center text-sm font-medium transition-colors ${
                    mode === m.value ? 'border-brand bg-brand-soft text-brand' : 'border-border-primary text-content-secondary hover:border-brand'
                  }`}
                >
                  <input
                    type="radio"
                    name="refund-mode"
                    value={m.value}
                    checked={mode === m.value}
                    onChange={() => {
                      setMode(m.value)
                      setRawValue('')
                    }}
                    className="sr-only"
                  />
                  {m.label}
                </label>
              ))}
            </div>
          </fieldset>

          {mode !== 'Full' && (
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-content-primary">{mode === 'Amount' ? 'المبلغ اللي هيترجع' : 'النسبة اللي هترجع (%)'}</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                max={mode === 'Percent' ? 100 : paidAmount}
                value={rawValue}
                onChange={(e) => setRawValue(e.target.value)}
                className="h-11 rounded-200 border border-border-primary bg-white px-3 text-content-primary outline-none focus:border-brand"
                dir="ltr"
              />
              {valueError && <span className="text-danger">{valueError}</span>}
            </label>
          )}

          <div className="rounded-200 bg-surface-muted p-3 text-sm" aria-live="polite">
            {refundAmount !== null && !valueError ? (
              <>
                هيتم رد <span className="font-bold text-danger">{formatMoney(refundAmount, currency)}</span>
                {mode === 'Percent' && valueValid && <> ({value}% من المدفوع)</>}
              </>
            ) : (
              <span className="text-content-secondary">اكتب {mode === 'Amount' ? 'المبلغ' : 'النسبة'} عشان يظهر هيترجع كام.</span>
            )}
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-content-primary">صورة التحويل</span>
            <input
              ref={fileInput}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
                {file ? 'تغيير الصورة' : 'اختار الصورة'}
              </Button>
              <span className="truncate text-content-secondary">{file?.name ?? 'PDF أو JPG أو PNG — 2 ميجا بحد أقصى'}</span>
            </div>
          </div>

          <p className="text-xs text-content-secondary">بعد الاسترداد الإعلان هيتقفل، والمبلغ هيتخصم من الحسابات المالية.</p>

          {error && <p className="text-sm text-danger">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" variant="danger" disabled={!canSubmit} loading={refund.isPending} loadingText="جارِ الحفظ...">
              تأكيد الاسترداد
            </Button>
            <Button type="button" variant="secondary" disabled={refund.isPending} onClick={onClose}>
              إلغاء
            </Button>
          </div>
        </form>
      </div>
    </>
  )
}
