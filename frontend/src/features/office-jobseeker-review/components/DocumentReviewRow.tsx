import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ReasonForm } from './ReasonForm'
import type { OfficeJobSeekerDocument } from '../types/officeJobSeekerReview.types'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'

export function DocumentReviewRow({
  document,
  profileId,
  canReview,
  isApproving,
  isRejecting,
  rejectError,
  onApprove,
  onReject,
}: {
  /** 2026-12-15 (E2E): false for view-only roles (أبونا) — no approve/reject buttons then. */
  canReview: boolean
  document: OfficeJobSeekerDocument
  profileId: string
  isApproving: boolean
  isRejecting: boolean
  rejectError?: string
  onApprove: () => void
  /** onDone closes the reason form — called only once the reject succeeded, so a failure stays visible. */
  onReject: (reason: string, onDone: () => void) => void
}) {
  const { t } = useTranslation('officeJobSeekerReview')
  const [showReject, setShowReject] = useState(false)
  const { preview, isLoading: isLoadingPreview, error: previewError, open: openPreview, close: closePreview } = useFilePreview()

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-text">{t(`documentType.${document.documentType}`)}</span>
        <StatusTag
          domain="documentReview"
          value={document.reviewStatus}
          label={t(`documentStatus.${document.reviewStatus}`)}
        />
      </div>

      <p className="text-sm break-all text-text-muted">{document.originalFileName}</p>
      {document.rejectionReason && (
        <p className="text-sm text-danger">
          {t('rejectionReasonLabel')}: {document.rejectionReason}
        </p>
      )}

      <Button
        variant="secondary"
        disabled={isLoadingPreview}
        onClick={() =>
          void openPreview(`/api/office/job-seekers/${profileId}/documents/${document.id}/download`)
        }
        className="self-start"
      >
        {t('viewDocumentAction')}
      </Button>

      {canReview && !showReject && (
        <div className="flex gap-2">
          <Button
            disabled={isApproving || document.reviewStatus === 'Approved'}
            onClick={onApprove}
            className="bg-success hover:bg-success/90"
          >
            {t('approve')}
          </Button>
          <Button
            variant="danger"
            disabled={document.reviewStatus === 'Rejected'}
            onClick={() => setShowReject(true)}
          >
            {t('reject')}
          </Button>
        </div>
      )}

      {canReview && showReject && (
        <ReasonForm
          confirmLabel={t('reject')}
          isSubmitting={isRejecting}
          error={rejectError}
          onConfirm={(reason) => {
            onReject(reason, () => setShowReject(false))
          }}
          onCancel={() => setShowReject(false)}
        />
      )}

      {/* e.g. CV view limit reached / no approved CV — used to fail silently (2026-12-03). */}
      {previewError && <p className="text-sm text-danger">{previewError}</p>}
      {preview && <FilePreviewModal preview={preview} onClose={closePreview} />}
    </Card>
  )
}
