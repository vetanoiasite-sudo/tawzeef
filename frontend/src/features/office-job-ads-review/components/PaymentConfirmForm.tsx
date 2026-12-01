import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'

export function PaymentConfirmForm({
  isSubmitting,
  error,
  onConfirm,
  onCancel,
}: {
  isSubmitting: boolean
  error?: string
  /** Confirmed 2026-11-30: no package choice here anymore — the employer already picked one at
   * ad-creation time, and the ad is already Published by the time this screen can show. Only a
   * receipt photo (invoice, InstaPay screenshot, whatever the payer sent) is required. */
  onConfirm: (receiptFile: File) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('officeJobAdsReview')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setReceiptFile(e.target.files?.[0] ?? null)
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-primary/40 p-3">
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
