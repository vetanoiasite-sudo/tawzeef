import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import {
  useMyCommercialAdDetail,
  useSubmitCommercialAd,
  useUpdateCommercialAd,
} from '../api/advertiserDashboard.queries'
import { CommercialAdEditForm } from '../components/CommercialAdEditForm'
import { EmptyState } from '@/shared/ui/EmptyState'
import { useAuthenticatedImage } from '@/shared/hooks/useAuthenticatedImage'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { formatDate } from '@/shared/lib/arabicDates'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function CommercialAdDetailPage() {
  const { t } = useTranslation('advertiserDashboard')
  const toast = useToast()
  const { id } = useParams<{ id: string }>()
  const adId = id ?? ''

  const { data: ad, isLoading, error } = useMyCommercialAdDetail(adId)
  const submit = useSubmitCommercialAd(adId)
  const update = useUpdateCommercialAd(adId)
  const [isEditing, setIsEditing] = useState(false)
  const imageSrc = useAuthenticatedImage(ad?.imageUrl)

  // A 404/403 used to spin forever (isLoading false, ad undefined) — show the error instead.
  if (error) return <EmptyState message={errorMessage(error) ?? t('loadError', { defaultValue: 'تعذر تحميل الإعلان.' })} />
  if (isLoading || !ad) {
    return <LoadingState />
  }
  const canEdit = ad.status === 'Draft' || ad.status === 'Rejected'
  // 2026-12-16 (product owner): once the ad went to the office it stays locked (the backend only
  // edits Draft/Rejected) — say so, and who to call, instead of a page with no edit and no reason.
  // Not on Expired/Closed: there's nothing left to change.
  const isLocked = !canEdit && ad.status !== 'Expired' && ad.status !== 'Closed'
  const contactPhone = ad.officePhone || ad.officePaymentContactPhone

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/advertiser/dashboard" className="text-sm font-medium text-primary hover:underline">
        {t('backToDashboard')}
      </Link>

      <Card className="flex flex-col gap-5">
        <PageHeader title={ad.title} />
        <p className="text-sm text-text-muted">{ad.officeName}</p>

        <div className="aspect-[16/5] w-full overflow-hidden rounded-200 bg-surface-muted">
          {imageSrc && <img src={imageSrc} alt="" className="size-full object-cover" />}
        </div>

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

        {ad.status === 'ApprovedAwaitingPayment' && !ad.payment && ad.officePaymentContactPhone && (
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
            {ad.payment.refund && (
              <p className="text-sm font-semibold text-danger">
                {t('refundLine', {
                  amount: ad.payment.refund.amount,
                  currency: ad.payment.refund.currency,
                  date: formatDate(ad.payment.refund.refundedAt),
                })}
              </p>
            )}
            {ad.expiresAt && (
              <p className="text-sm text-text">
                {t('expiresAtLabel')}: {formatDate(ad.expiresAt)}
              </p>
            )}
          </section>
        )}

        {isLocked && (
          <p className="border-t border-surface-muted pt-5 text-sm text-content-tertiary">
            {contactPhone ? (
              <>
                {t('lockedEditHintWithPhone')}{' '}
                <bdi dir="ltr" className="font-semibold">
                  {contactPhone}
                </bdi>
                .
              </>
            ) : (
              t('lockedEditHint')
            )}
          </p>
        )}

        {canEdit && isEditing && (
          <CommercialAdEditForm
            ad={ad}
            isSubmitting={update.isPending}
            error={errorMessage(update.error)}
            onSubmit={(payload) =>
              update.mutate(payload, {
                onSuccess: () => {
                  setIsEditing(false)
                  toast.success(t('editSuccess'))
                },
              })
            }
            onCancel={() => setIsEditing(false)}
          />
        )}

        {canEdit && !isEditing && (
          <div className="flex flex-col gap-2 border-t border-surface-muted pt-5">
            {ad.status === 'Rejected' && <p className="text-sm text-content-tertiary">{t('rejectedEditHint')}</p>}
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setIsEditing(true)}>
                {t('editAction')}
              </Button>
            </div>
          </div>
        )}

        {ad.status === 'Draft' && !isEditing && (
          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              className="self-start"
              disabled={submit.isPending}
              loading={submit.isPending}
              loadingText={t('submittingAction', { defaultValue: 'جارِ الإرسال...' })}
              onClick={() =>
                submit.mutate(undefined, { onSuccess: () => toast.success(t('submitSuccess')) })
              }
            >
              {t('submitAction')}
            </Button>
            {errorMessage(submit.error) && (
              <p className="text-sm text-danger">{errorMessage(submit.error)}</p>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
