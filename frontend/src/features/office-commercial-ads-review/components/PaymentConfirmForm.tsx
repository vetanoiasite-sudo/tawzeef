import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import type { CommercialAdPackageInfo } from '../types/officeCommercialAdsReview.types'

export function PaymentConfirmForm({
  package: pkg,
  isSubmitting,
  error,
  onConfirm,
  onCancel,
}: {
  /** What the advertiser already picked at ad-creation time — read-only here, the office is just
   * confirming payment against it (confirmed 2026-11-30: no package choice at this step anymore). */
  package: CommercialAdPackageInfo | null
  isSubmitting: boolean
  error?: string
  onConfirm: (receiptFile: File) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('officeCommercialAdsReview')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setReceiptFile(e.target.files?.[0] ?? null)
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-primary/40 p-3">
      {pkg && (
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium text-text">
            {t('paymentPackageLabel')}: {pkg.name} — {pkg.price} {pkg.currency} / {pkg.durationDays} يوم
          </p>
          <div className="flex flex-wrap gap-1.5">
            {pkg.placements.map((placement) => (
              <span
                key={placement}
                className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand"
              >
                {t(`placement.${placement}`)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-bold text-content-primary">{t('paymentReceiptLabel')}</span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          onClick={() => fileInputRef.current?.click()}
        >
          {receiptFile ? t('replaceReceipt') : t('uploadReceipt')}
        </Button>
        <p className="text-xs text-text-muted">{receiptFile ? receiptFile.name : t('noReceiptUploaded')}</p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <Button
          variant="primary"
          disabled={isSubmitting || !receiptFile}
          loading={isSubmitting}
          loadingText="جارِ التأكيد..."
          onClick={() => receiptFile && onConfirm(receiptFile)}
        >
          {t('confirmPaymentAction')}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          {t('cancel')}
        </Button>
      </div>
    </div>
  )
}
