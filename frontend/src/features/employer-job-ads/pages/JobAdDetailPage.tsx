import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { JobAdForm } from '../components/JobAdForm'
import {
  useCloseJobAd,
  useMyJobAdDetail,
  useRenewJobAd,
  useSubmitJobAd,
  useUpdateJobAd,
} from '../api/employerJobAds.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { JobRequirementsDetails } from '@/shared/ui/JobRequirementsDetails'
import { JobTermsDetails } from '@/shared/ui/JobTermsDetails'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { formatDate } from '@/shared/lib/arabicDates'
import { PaymentDeadlineNotice } from '@/shared/ui/PaymentDeadlineNotice'
import { CvTopUpCard } from '../components/CvTopUpCard'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function JobAdDetailPage() {
  const { t } = useTranslation('employerJobAds')
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const adId = id ?? ''
  const [isEditing, setIsEditing] = useState(false)

  const { data: ad, isLoading, error: loadError } = useMyJobAdDetail(adId)
  const update = useUpdateJobAd(adId)
  const submit = useSubmitJobAd(adId)
  const close = useCloseJobAd(adId)
  const renew = useRenewJobAd(adId)

  if (loadError) return <QueryErrorState error={loadError} backTo="/employer/job-advertisements" />

  if (isLoading || !ad) {
    return <LoadingState />
  }

  const canEdit = ad.status === 'Draft' || ad.status === 'Rejected' || ad.status === 'Published'
  const canSubmit = ad.status === 'Draft'
  const canClose = ad.status === 'Published'
  const canRenew = ad.status === 'Expired'

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link
        to="/employer/job-advertisements"
        className="text-sm font-medium text-primary hover:underline"
      >
        {t('backToList')}
      </Link>

      {isEditing ? (
        <Card className="flex flex-col gap-5">
          <PageHeader title={ad.title} />
          <JobAdForm
            ad={ad}
            isSubmitting={update.isPending}
            submitError={errorMessage(update.error)}
            onSubmit={(values) => update.mutate(values, { onSuccess: () => setIsEditing(false) })}
          />
          <Button variant="ghost" onClick={() => setIsEditing(false)} className="self-start">
            {t('cancelAction')}
          </Button>
        </Card>
      ) : (
        <Card className="flex flex-col gap-5">
          <PageHeader
            title={ad.title}
            action={
              canEdit && (
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                  {t('editAction')}
                </Button>
              )
            }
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
                <p className="text-text-muted">{t('descriptionLabel')}</p>
                <p className="whitespace-pre-line text-text">{ad.description}</p>
              </div>
            )}
            <div>
              <p className="text-text-muted">
                {t('officeLabel', { defaultValue: 'مكتب التوظيف' })}
              </p>
              <p className="text-text">{ad.officeName ?? '—'}</p>
            </div>
            {ad.createdByName && (
              <div>
                <p className="text-text-muted">اللي عمل الإعلان</p>
                <p className="text-text">{ad.createdByName}</p>
              </div>
            )}
            <div>
              <p className="text-text-muted">{t('governorateLabel')}</p>
              <p className="text-text">{ad.governorate ?? '—'}</p>
            </div>
            <div>
              <p className="text-text-muted">{t('cityLabel')}</p>
              <p className="text-text">{ad.city ?? '—'}</p>
            </div>
            <div>
              <p className="text-text-muted">{t('vacancyCountLabel')}</p>
              <p className="text-text">{ad.vacancyCount}</p>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 border-t border-surface-muted pt-5 text-sm sm:grid-cols-2">
            <h2 className="col-span-1 font-semibold text-text sm:col-span-2">{t('requirementsSection')}</h2>
            <JobRequirementsDetails requirements={ad} categoryName={ad.categoryName} />
          </section>

          <section className="border-t border-surface-muted pt-5">
            <JobTermsDetails terms={ad.terms} salaryMin={ad.salaryMin} />
          </section>

          {/* 2026-12-09: the 3-day payment deadline, or "stopped for non-payment". */}
          <PaymentDeadlineNotice
            status={ad.status}
            hasPayment={!!ad.payment}
            paymentDueAt={ad.paymentDueAt}
            stoppedForNonPaymentAt={ad.stoppedForNonPaymentAt}
            audience="company"
            paymentContactPhone={ad.officePaymentContactPhone}
          />
          {ad.status === 'Published' && !ad.payment && !ad.paymentDueAt && ad.officePaymentContactPhone && (
            <section className="flex flex-col gap-1 rounded-md border border-warning/30 bg-warning/5 p-4">
              <p className="text-sm font-semibold text-text">{t('paymentDueBannerTitle')}</p>
              <p className="text-sm text-text">
                {t('paymentDueBannerBody', { phone: ad.officePaymentContactPhone })}
              </p>
            </section>
          )}

          {ad.payment && (
            <section className="flex flex-col gap-1 rounded-md border border-surface-muted p-4">
              <h2 className="mb-1 font-semibold text-text">{t('paymentSection')}</h2>
              <p className="text-sm text-text">
                {t('paymentAmount')}: {ad.payment.amount} {ad.payment.currency}
              </p>
              <p className="text-sm text-text">
                {t('paymentStatus')}: {t(`paymentStatusValue.${ad.payment.paymentStatus}`, { defaultValue: ad.payment.paymentStatus })}
              </p>
              {ad.payment.paidAt && (
                <p className="text-sm text-text-muted">
                  {t('paymentPaidAt')}: {formatDate(ad.payment.paidAt)}
                </p>
              )}
              {ad.payment.refund && (
                <p className="text-sm font-semibold text-danger">
                  {t('refundLine', {
                    amount: ad.payment.refund.amount,
                    currency: ad.payment.refund.currency,
                    date: formatDate(ad.payment.refund.refundedAt),
                  })}
                </p>
              )}
              <p className="text-sm text-text">
                {t('cvQuotaLabel')}: {ad.cvViewsUsed}
                {ad.cvViewLimit !== null ? ` / ${ad.cvViewLimit}` : ` (${t('cvQuotaUnlimited')})`}
              </p>
            </section>
          )}

          {/* 2026-12-09: see more CVs — upgrade the package or buy extra CVs (paid ads only). */}
          {ad.payment && !ad.payment.refund && <CvTopUpCard adId={ad.id} />}

          <div className="flex flex-wrap gap-3 border-t border-surface-muted pt-5">
            {canSubmit && (
              <Button
                variant="primary"
                disabled={submit.isPending}
                loading={submit.isPending}
                loadingText="جارِ الإرسال..."
                onClick={() => submit.mutate()}
              >
                {t('submitForReview')}
              </Button>
            )}
            {canClose && (
              <Button
                variant="danger"
                disabled={close.isPending}
                loading={close.isPending}
                loadingText="جارِ الإغلاق..."
                onClick={() => {
                  if (window.confirm(t('closeConfirm'))) close.mutate()
                }}
              >
                {t('closeAction')}
              </Button>
            )}
            {canRenew && (
              <Button
                variant="primary"
                disabled={renew.isPending}
                loading={renew.isPending}
                loadingText="جارِ التجديد..."
                onClick={() =>
                  renew.mutate(undefined, {
                    onSuccess: (renewed) => {
                      void navigate(`/employer/job-advertisements/${renewed.id}`)
                    },
                  })
                }
              >
                {t('renewAction')}
              </Button>
            )}
            <Link to={`/employer/job-advertisements/${ad.id}/applicants`}>
              <Button variant="secondary">{t('applicantsAction')}</Button>
            </Link>
          </div>

          {(errorMessage(submit.error) ||
            errorMessage(close.error) ||
            errorMessage(renew.error)) && (
            <p className="text-sm text-danger">
              {errorMessage(submit.error) ?? errorMessage(close.error) ?? errorMessage(renew.error)}
            </p>
          )}
        </Card>
      )}
    </div>
  )
}
