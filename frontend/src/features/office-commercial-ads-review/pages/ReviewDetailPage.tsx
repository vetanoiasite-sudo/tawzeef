import { useState } from 'react'
import { RefundDetails, RefundModal } from '@/features/ad-refunds'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useAccess } from '@/shared/auth/useAccess'
import { ReasonForm } from '../components/ReasonForm'
import { PaymentConfirmForm } from '../components/PaymentConfirmForm'
import {
  useApproveCommercialAd,
  useConfirmCommercialAdPayment,
  useOfficeCommercialAdDetail,
  usePauseCommercialAd,
  useRejectCommercialAd,
  useResumeCommercialAd,
} from '../api/officeCommercialAdsReview.queries'
import { useAuthenticatedImage } from '@/shared/hooks/useAuthenticatedImage'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { OldPriceBadge } from '@/shared/ui/OldPriceBadge'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { useFilePreview } from '@/shared/hooks/useFilePreview'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function ReviewDetailPage() {
  const { t } = useTranslation('officeCommercialAdsReview')
  const { hasPermission } = useAccess()
  const { id } = useParams<{ id: string }>()
  const adId = id ?? ''
  const [showReject, setShowReject] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [showRefund, setShowRefund] = useState(false)

  const { data: ad, isLoading, error: loadError } = useOfficeCommercialAdDetail(adId)
  const approve = useApproveCommercialAd(adId)
  const reject = useRejectCommercialAd(adId)
  const pause = usePauseCommercialAd(adId)
  const resume = useResumeCommercialAd(adId)
  const confirmPayment = useConfirmCommercialAdPayment(adId)
  const receipt = useFilePreview()
  const imageSrc = useAuthenticatedImage(ad?.imageUrl)

  if (loadError) return <QueryErrorState error={loadError} backTo="/office/commercial-ads" />

  if (isLoading || !ad) {
    return <LoadingState />
  }

  const canDecide = ad.status === 'UnderReview' && hasPermission('commercialads.approve')
  const canConfirmPayment =
    ad.status === 'ApprovedAwaitingPayment' && hasPermission('advertisementpayments.record')
  const canPause = ad.status === 'Published' && hasPermission('commercialads.pause')
  const canResume = ad.status === 'Paused' && hasPermission('commercialads.pause')
  const canRefund = !!ad.payment && !ad.payment.refund && hasPermission('commercialads.refund')

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link
        to="/office/commercial-ads"
        className="text-sm font-medium text-primary hover:underline"
      >
        {t('backToQueue')}
      </Link>

      <Card className="flex flex-col gap-5">
        <PageHeader title={ad.title} />
        <p className="text-sm text-text-muted">{ad.advertiserDisplayName}</p>

        <div className="aspect-[16/5] w-full overflow-hidden rounded-200 bg-surface-muted">
          {imageSrc && <img src={imageSrc} alt="" className="size-full object-cover" />}
        </div>
        {/* 2026-12-15: uploads under 800×250 are refused now; older ads may still have one. */}
        {ad.imageTooSmall && (
          <p
            role="alert"
            className="rounded-200 border border-warning/40 bg-orange-50 px-4 py-3 text-sm font-medium text-content-primary"
          >
            صورة الإعلان صغيرة ({ad.imageWidth}×{ad.imageHeight}) — أقل من 800×250، فهتبان مش واضحة
            على الموقع. الصورة مبتتغيرش بعد الرفع، فلو عايزها أوضح ارفض الإعلان وقول للمعلن يعمل
            إعلان جديد بصورة أكبر.
          </p>
        )}
        {ad.clickThroughUrl && (
          <a
            href={ad.clickThroughUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-brand hover:underline"
          >
            {ad.clickThroughUrl}
          </a>
        )}

        <div className="flex flex-col gap-2 rounded-md bg-surface-muted p-4">
          <StatusTag domain="commercialAd" value={ad.status} label={t(`status.${ad.status}`)} />
          {ad.rejectionReason && (
            <p className="text-sm text-danger">
              {t('rejectionReasonLabel')}: {ad.rejectionReason}
            </p>
          )}
        </div>

        {ad.package && (
          <section className="flex flex-col gap-2 rounded-md border border-surface-muted p-4">
            <h2 className="font-semibold text-text">{t('packageLabel')}</h2>
            <p className="text-sm text-text">
              {ad.package.name} — {ad.package.price} {ad.package.currency}{' '}
              {t('packagePriceSuffix', { days: ad.package.durationDays })}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
              <span>{t('packageShowsIn')}</span>
              {ad.package.placements.map((placement) => (
                <span
                  key={placement}
                  className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 font-medium text-brand"
                >
                  {t(`placement.${placement}`)}
                </span>
              ))}
            </div>
          </section>
        )}

        {ad.payment && (
          <section className="flex flex-col gap-1 rounded-md border border-surface-muted p-4">
            <h2 className="mb-1 font-semibold text-text">{t('paymentSection')}</h2>
            <p className="text-sm text-text">
              {t('paymentAmount')}: {ad.payment.amount} {ad.payment.currency}
              {ad.payment.isOldPrice && (
                <span className="ms-2">
                  <OldPriceBadge
                    currentPrice={ad.payment.currentPackagePrice}
                    currency={ad.payment.currency}
                  />
                </span>
              )}
            </p>
            {/* Audit 🟡 (2026-12-03): the receipt existed but had no link anywhere on this page. The
                endpoint needs commercialads.review — the same permission as this page itself. */}
            {ad.payment.receiptUrl && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-2 self-start"
                loading={receipt.isLoading}
                onClick={() => void receipt.open(ad.payment!.receiptUrl)}
              >
                {t('viewReceiptAction')}
              </Button>
            )}
            {receipt.error && <p className="text-sm text-danger">{receipt.error}</p>}
          </section>
        )}
        {receipt.preview && <FilePreviewModal preview={receipt.preview} onClose={receipt.close} />}
        {ad.payment?.refund && <RefundDetails refund={ad.payment.refund} />}

        {canDecide && (
          <section className="flex flex-col gap-2 border-t border-surface-muted pt-5">
            {!showReject ? (
              <div className="flex gap-3">
                <Button
                  variant="success"
                  disabled={approve.isPending}
                  loading={approve.isPending}
                  loadingText="جارِ الموافقة..."
                  onClick={() => approve.mutate()}
                >
                  {t('approveAction')}
                </Button>
                <Button variant="danger" onClick={() => setShowReject(true)}>
                  {t('rejectAction')}
                </Button>
              </div>
            ) : (
              <ReasonForm
                confirmLabel={t('rejectAction')}
                isSubmitting={reject.isPending}
                error={errorMessage(reject.error)}
                onConfirm={(reason) => {
                  reject.mutate(reason, { onSuccess: () => setShowReject(false) })
                }}
                onCancel={() => setShowReject(false)}
              />
            )}
            {errorMessage(approve.error) && (
              <p className="text-sm text-danger">{errorMessage(approve.error)}</p>
            )}
          </section>
        )}

        {canConfirmPayment && (
          <section className="flex flex-col gap-2 border-t border-surface-muted pt-5">
            {!showPayment ? (
              <Button variant="primary" className="self-start" onClick={() => setShowPayment(true)}>
                {t('confirmPaymentAction')}
              </Button>
            ) : (
              <PaymentConfirmForm
                package={ad.package}
                isSubmitting={confirmPayment.isPending}
                error={errorMessage(confirmPayment.error)}
                onConfirm={(file) => {
                  confirmPayment.mutate({ file }, { onSuccess: () => setShowPayment(false) })
                }}
                onCancel={() => setShowPayment(false)}
              />
            )}
          </section>
        )}

        {(canPause || canResume || canRefund) && (
          <div className="flex flex-wrap gap-3 border-t border-surface-muted pt-5">
            {canRefund && (
              <Button variant="danger" onClick={() => setShowRefund(true)}>
                {t('refundAction')}
              </Button>
            )}
            {canPause && (
              <Button
                variant="danger"
                disabled={pause.isPending}
                loading={pause.isPending}
                loadingText="جارِ الإيقاف..."
                onClick={() => pause.mutate()}
              >
                {t('pauseAction')}
              </Button>
            )}
            {canResume && (
              <Button
                variant="primary"
                disabled={resume.isPending}
                loading={resume.isPending}
                loadingText="جارِ الاستئناف..."
                onClick={() => resume.mutate()}
              >
                {t('resumeAction')}
              </Button>
            )}
          </div>
        )}
        {(errorMessage(pause.error) ?? errorMessage(resume.error)) && (
          <p className="text-sm text-danger">
            {errorMessage(pause.error) ?? errorMessage(resume.error)}
          </p>
        )}
        {showRefund && ad.payment && (
          <RefundModal
            kind="Commercial"
            adId={ad.id}
            adTitle={ad.title}
            paidAmount={ad.payment.amount}
            currency={ad.payment.currency}
            onClose={() => setShowRefund(false)}
          />
        )}
      </Card>
    </div>
  )
}
