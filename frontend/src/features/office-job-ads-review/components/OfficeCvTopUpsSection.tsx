import { useRef, useState, type ChangeEvent } from 'react'
import { ApiError } from '@/shared/api/types'
import { useAccess } from '@/shared/auth/useAccess'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { describeTopUp, formatCvLimit, formatMoney } from '@/shared/lib/cvTopUps'
import { formatDateTime } from '@/shared/lib/arabicDates'
import { Button } from '@/shared/ui/Button'
import { TextArea } from '@/shared/ui/TextInput'
import { CvTopUpStatusBadge } from '@/shared/ui/CvTopUpStatusBadge'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { useToast } from '@/shared/ui/useToast'
import { useConfirmCvTopUp, useOfficeCvTopUps, useRejectCvTopUp } from '../api/officeJobAdsReview.queries'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/**
 * 2026-12-09 (product owner): the company asked to see more CVs on this ad (package upgrade or
 * extra CVs). The payment staff confirm it with the receipt — the ad's CV limit changes only then —
 * or reject it with a reason. Confirmed ones show in the accounts page.
 */
export function OfficeCvTopUpsSection({ adId }: { adId: string }) {
  const toast = useToast()
  const { hasPermission } = useAccess()
  const canRecord = hasPermission('advertisementpayments.record')
  const { data: topUps } = useOfficeCvTopUps(adId)
  const confirm = useConfirmCvTopUp(adId)
  const reject = useRejectCvTopUp(adId)
  const fileRef = useRef<HTMLInputElement>(null)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const preview = useFilePreview()

  if (!topUps || topUps.length === 0) return null
  const pending = topUps.find((t) => t.status === 'Pending')
  const history = topUps.filter((t) => t.status !== 'Pending')

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file && pending)
      confirm.mutate({ topUpId: pending.id, file }, { onSuccess: () => toast.success('اتأكد السداد واتضافت الزيادة على الإعلان.') })
  }

  return (
    <section className="flex flex-col gap-3 rounded-md border border-brand/20 bg-brand-softer p-4">
      <h2 className="font-semibold text-text">طلبات زيادة الـ CVs</h2>

      {pending && (
        <div className="flex flex-col gap-2 rounded-md border border-warning/30 bg-warning/5 p-3">
          <p className="text-sm font-semibold text-text">
            الشركة طلبت {describeTopUp(pending)} — المبلغ {formatMoney(pending.amount, pending.currency)}
          </p>
          <p className="text-xs text-text-muted">
            {pending.requestedByName && `طلبها ${pending.requestedByName} · `}
            {formatDateTime(pending.requestedAt)}
          </p>
          {canRecord ? (
            <>
              <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="hidden" onChange={handleFile} />
              {!rejecting ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" loading={confirm.isPending} loadingText="جارِ التأكيد..." onClick={() => fileRef.current?.click()}>
                    ارفع الإيصال وأكّد السداد
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setRejecting(true)}>
                    رفض الطلب
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <TextArea id={`reject-topup-${pending.id}`} label="سبب الرفض" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={!reason.trim()}
                      loading={reject.isPending}
                      onClick={() =>
                        reject.mutate(
                          { topUpId: pending.id, reason: reason.trim() },
                          { onSuccess: () => { setRejecting(false); setReason(''); toast.success('الطلب اترفض.') } },
                        )
                      }
                    >
                      تأكيد الرفض
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setRejecting(false)}>
                      رجوع
                    </Button>
                  </div>
                </div>
              )}
              <p className="text-xs text-text-muted">الزيادة بتتضاف على الإعلان أول ما تأكّد السداد، وبتظهر في صفحة الحسابات.</p>
            </>
          ) : (
            <p className="text-xs text-text-muted">تأكيد السداد للي معاه صلاحية تسجيل المدفوعات.</p>
          )}
          {errorMessage(confirm.error ?? reject.error) && <p className="text-sm text-danger">{errorMessage(confirm.error ?? reject.error)}</p>}
        </div>
      )}

      {history.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {history.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-text">
                {describeTopUp(t)} — {formatMoney(t.amount, t.currency)}
                <span className="text-xs text-text-muted"> · {formatDateTime(t.paidAt ?? t.requestedAt)}</span>
                {t.status === 'Paid' && (
                  <span className="block text-xs text-text-muted">
                    الحد بقى {formatCvLimit(t.cvViewLimitAfter)} (كان {formatCvLimit(t.cvViewLimitBefore)})
                  </span>
                )}
                {t.rejectionReason && <span className="block text-xs text-danger">السبب: {t.rejectionReason}</span>}
              </span>
              <span className="flex items-center gap-2">
                {t.receiptUrl && (
                  <Button size="sm" variant="ghost" onClick={() => void preview.open(t.receiptUrl!)}>
                    الإيصال
                  </Button>
                )}
                <CvTopUpStatusBadge status={t.status} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {preview.error && <p className="text-sm text-danger">{preview.error}</p>}
      {preview.preview && <FilePreviewModal preview={preview.preview} onClose={preview.close} />}
    </section>
  )
}
