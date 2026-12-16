import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useAccess } from '@/shared/auth/useAccess'
import { CategoryAssignmentForm } from '../components/CategoryAssignmentForm'
import { OfficeJobAdEditForm } from '../components/OfficeJobAdEditForm'
import { PaymentConfirmForm } from '../components/PaymentConfirmForm'
import { ReasonForm } from '../components/ReasonForm'
import {
  useApproveJobAd,
  useAssignCategory,
  useConfirmPayment,
  useOfficeJobAdDetail,
  usePauseJobAd,
  useRejectJobAd,
  useResumeJobAd,
  useUpdateJobAd,
} from '../api/officeJobAdsReview.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { OldPriceBadge } from '@/shared/ui/OldPriceBadge'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { JobRequirementsDetails } from '@/shared/ui/JobRequirementsDetails'
import { JobTermsDetails } from '@/shared/ui/JobTermsDetails'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { RefundDetails, RefundModal } from '@/features/ad-refunds'
import { formatDate } from '@/shared/lib/arabicDates'
import { PaymentDeadlineNotice } from '@/shared/ui/PaymentDeadlineNotice'
import { OfficeCvTopUpsSection } from '../components/OfficeCvTopUpsSection'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}



export default function ReviewDetailPage() {
  const { t } = useTranslation('officeJobAdsReview')
  const { hasPermission } = useAccess()
  const { id } = useParams<{ id: string }>()
  const adId = id ?? ''
  const [showReject, setShowReject] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showRefund, setShowRefund] = useState(false)

  const { data: ad, isLoading, error: loadError } = useOfficeJobAdDetail(adId)
  const approve = useApproveJobAd(adId)
  const reject = useRejectJobAd(adId)
  const pause = usePauseJobAd(adId)
  const resume = useResumeJobAd(adId)
  const confirmPayment = useConfirmPayment(adId)
  const update = useUpdateJobAd(adId)
  const assignCategory = useAssignCategory(adId)
  const receipt = useFilePreview()

  if (loadError) return <QueryErrorState error={loadError} backTo="/office/job-advertisements" />

  if (isLoading || !ad) {
    return <LoadingState />
  }

  // Mirrors JobAdvertisementReviewService.IsOfficeEditable (2026-12-03): not the employer's own
  // Draft/Rejected copy, not Closed/Expired history.
  const canEdit =
    ['SubmittedForReview', 'UnderReview', 'Published', 'Paused'].includes(ad.status) &&
    hasPermission('jobadvertisements.edit')
  const canAssignCategory = ad.status === 'UnderReview' && hasPermission('jobadvertisements.approve')
  const canDecide = ad.status === 'UnderReview' && hasPermission('jobadvertisements.approve')
  // Confirmed 2026-11-30: approval publishes immediately now, so "awaiting payment" is Published
  // with no payment recorded yet (ApprovedAwaitingPayment is kept in the enum for old data only).
  const canConfirmPayment =
    // Any ad that was ever published can be paid for — also after it expired/closed (2026-12-03).
    !!ad.publishedAt && !ad.payment && hasPermission('advertisementpayments.record')
  const canPause = ad.status === 'Published' && hasPermission('jobadvertisements.pause')
  const canResume = ad.status === 'Paused' && hasPermission('jobadvertisements.pause')
  const canRefund = !!ad.payment && !ad.payment.refund && hasPermission('jobadvertisements.refund')

  if (showEdit) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
        <Link
          to="/office/job-advertisements"
          className="text-sm font-medium text-primary hover:underline"
        >
          {t('backToQueue')}
        </Link>
        <OfficeJobAdEditForm
          ad={ad}
          isSubmitting={update.isPending}
          error={errorMessage(update.error)}
          onSubmit={(payload) => update.mutate(payload, { onSuccess: () => setShowEdit(false) })}
          onCancel={() => setShowEdit(false)}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link
        to="/office/job-advertisements"
        className="text-sm font-medium text-primary hover:underline"
      >
        {t('backToQueue')}
      </Link>

      <Card className="flex flex-col gap-5">
        <PageHeader
          title={ad.title}
          action={
            canEdit && (
              <Button variant="secondary" size="sm" onClick={() => setShowEdit(true)}>
                {t('editAction')}
              </Button>
            )
          }
        />
        <p className="text-sm text-text-muted">{ad.employerDisplayName}</p>

        {/* 2026-12-09: the 3-day payment deadline, or "stopped for non-payment". */}
        <PaymentDeadlineNotice
          status={ad.status}
          hasPayment={!!ad.payment}
          paymentDueAt={ad.paymentDueAt}
          stoppedForNonPaymentAt={ad.stoppedForNonPaymentAt}
          audience="office"
        />

        <div className="flex flex-col gap-2 rounded-md bg-surface-muted p-4">
          <StatusTag domain="advertisement" value={ad.status} label={t(`status.${ad.status}`)} />
          {ad.rejectionReason && (
            <p className="text-sm text-danger">
              {t('rejectionReasonLabel')}: {ad.rejectionReason}
            </p>
          )}
        </div>

        <section className="grid grid-cols-1 gap-4 border-t border-surface-muted pt-5 text-sm sm:grid-cols-2">
          {ad.description && (
            <div className="col-span-1 sm:col-span-2">
              <p className="text-text">{ad.description}</p>
            </div>
          )}
          <div>
            <p className="text-text-muted">{t('governorateLabel')}</p>
            <p className="text-text">{ad.governorate ?? '—'}</p>
          </div>
          <div>
            <p className="text-text-muted">{t('columnCity')}</p>
            <p className="text-text">{ad.city ?? '—'}</p>
          </div>
          {/* Audit 🟡 (2026-12-03): the office approved ads without ever seeing the salary or the
              package the employer picked — the package shows its saved (agreed) price. */}
          <div>
            <p className="text-text-muted">{t('salaryLabel')}</p>
            <p className="text-text">{ad.salaryMin != null ? `من ${ad.salaryMin}` : t('salaryNotSpecified')}</p>
          </div>
          <div>
            <p className="text-text-muted">{t('packageLabel')}</p>
            {ad.package ? (
              <p className="text-text">
                {ad.package.name} —{' '}
                {t('packageDetails', {
                  price: ad.package.price,
                  currency: ad.package.currency,
                  days: ad.package.durationDays,
                })}
                {' · '}
                {t('packageCvLimit', { count: ad.package.cvViewLimit ?? t('cvQuotaUnlimited') })}
              </p>
            ) : (
              <p className="text-text">{t('noPackage')}</p>
            )}
          </div>
          <div>
            <p className="text-text-muted">{t('columnSubmittedAt')}</p>
            <p className="text-text">
              {ad.submittedAt ? formatDate(ad.submittedAt) : '—'}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 border-t border-surface-muted pt-5 text-sm sm:grid-cols-2">
          <h2 className="col-span-1 font-semibold text-text sm:col-span-2">{t('requirementsSection')}</h2>
          <JobRequirementsDetails requirements={ad} categoryName={ad.categoryName} />
        </section>

        <section className="border-t border-surface-muted pt-5">
          <JobTermsDetails terms={ad.terms} salaryMin={ad.salaryMin} />
        </section>

        {ad.payment && (
          <section className="flex flex-col gap-1 rounded-md border border-surface-muted p-4">
            <h2 className="mb-1 font-semibold text-text">{t('paymentSection')}</h2>
            <p className="text-sm text-text">
              {t('paymentAmount')}: {ad.payment.amount} {ad.payment.currency}
              {ad.payment.isOldPrice && (
                <span className="ms-2">
                  <OldPriceBadge currentPrice={ad.payment.currentPackagePrice} currency={ad.payment.currency} />
                </span>
              )}
            </p>
            <p className="text-sm text-text">
              {t('paymentStatus')}: {t(`paymentStatusValue.${ad.payment.paymentStatus}`, { defaultValue: ad.payment.paymentStatus })}
            </p>
            <p className="text-sm text-text">
              {t('cvQuotaLabel')}: {ad.cvViewsUsed}
              {ad.cvViewLimit !== null ? ` / ${ad.cvViewLimit}` : ` (${t('cvQuotaUnlimited')})`}
            </p>
            {/* Same endpoint + permission as the accounts page's receipt button. */}
            {hasPermission('advertisementpayments.view') && ad.payment.receiptUrl && (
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
        {/* 2026-12-09: the company's requests to see more CVs (package upgrade / extra CVs). */}
        {ad.payment && <OfficeCvTopUpsSection adId={ad.id} />}

        {canAssignCategory && (
          <section className="flex flex-col gap-2 border-t border-surface-muted pt-5">
            <CategoryAssignmentForm
              currentCategoryId={ad.categoryId}
              currentCategoryName={ad.categoryName}
              currentJobTitle={ad.requiredJobTitle}
              isSubmitting={assignCategory.isPending}
              error={errorMessage(assignCategory.error)}
              onAssign={(payload) => assignCategory.mutate(payload)}
            />
            {!ad.categoryId && (
              <p className="text-sm text-content-tertiary">{t('categoryRequiredBeforeApprove')}</p>
            )}
          </section>
        )}

        {canDecide && (
          <section className="flex flex-col gap-2 border-t border-surface-muted pt-5">
            {!showReject ? (
              <div className="flex gap-3">
                <Button
                  variant="success"
                  disabled={approve.isPending || !ad.categoryId}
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

        <div className="flex flex-wrap gap-3 border-t border-surface-muted pt-5">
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
          {/* 2026-12-16: only once the ad was published — an ad still under review has no applicants. */}
          {hasPermission('jobapplications.view') && ad.publishedAt && (
            <Link to={`/office/job-advertisements/${ad.id}/applicants`}>
              <Button variant="secondary">{t('applicantsAction')}</Button>
            </Link>
          )}
          {canRefund && (
            <Button variant="danger" onClick={() => setShowRefund(true)}>
              {t('refundAction')}
            </Button>
          )}
        </div>
        {showRefund && ad.payment && (
          <RefundModal
            kind="Job"
            adId={ad.id}
            adTitle={ad.title}
            paidAmount={ad.payment.amount}
            currency={ad.payment.currency}
            onClose={() => setShowRefund(false)}
          />
        )}
        {(errorMessage(pause.error) ?? errorMessage(resume.error)) && (
          <p className="text-sm text-danger">{errorMessage(pause.error) ?? errorMessage(resume.error)}</p>
        )}
      </Card>
    </div>
  )
}
