import type { AdRefund } from '../types/adRefunds.types'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { Button } from '@/shared/ui/Button'
import { formatDateTime } from '@/shared/lib/arabicDates'
import { formatNumber } from '@/shared/lib/formatNumber'

/** The refund made on an ad — shown on the office ad detail page (2026-12-08). */
export function RefundDetails({ refund }: { refund: AdRefund }) {
  const receipt = useFilePreview()
  const money = `${formatNumber(refund.amount)} ${refund.currency === 'EGP' ? 'جنيه' : refund.currency}`

  return (
    <section className="flex flex-col gap-1 rounded-md border border-danger/30 bg-danger/5 p-4 text-sm">
      <h2 className="mb-1 font-semibold text-danger">تم الاسترداد</h2>
      <p className="text-content-primary">
        المبلغ المسترد: <span className="font-semibold text-danger">−{money}</span>
        {refund.percent != null && <> ({refund.percent}% من المدفوع)</>}
      </p>
      <p className="text-content-secondary">
        بواسطة {refund.refundedByName ?? '—'} · {formatDateTime(refund.refundedAt)}
      </p>
      <Button
        variant="secondary"
        size="sm"
        className="mt-2 self-start"
        loading={receipt.isLoading}
        onClick={() => void receipt.open(refund.receiptUrl)}
      >
        عرض صورة التحويل
      </Button>
      {receipt.error && <p className="text-danger">{receipt.error}</p>}
      {receipt.preview && <FilePreviewModal preview={receipt.preview} onClose={receipt.close} />}
    </section>
  )
}
