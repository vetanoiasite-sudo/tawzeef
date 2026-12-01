import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { useMyCommercialAdDetail, useSubmitCommercialAd } from '../api/advertiserDashboard.queries'
import { env } from '@/shared/config/env'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function CommercialAdDetailPage() {
  const { t } = useTranslation('advertiserDashboard')
  const toast = useToast()
  const { id } = useParams<{ id: string }>()
  const adId = id ?? ''

  const { data: ad, isLoading } = useMyCommercialAdDetail(adId)
  const submit = useSubmitCommercialAd(adId)

  if (isLoading || !ad) {
    return <LoadingState />
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/advertiser/dashboard" className="text-sm font-medium text-primary hover:underline">
        {t('backToDashboard')}
      </Link>

      <Card className="flex flex-col gap-5">
        <PageHeader title={ad.title} />
        <p className="text-sm text-text-muted">{ad.officeName}</p>

        <div className="aspect-[16/5] w-full overflow-hidden rounded-200 bg-surface-muted">
          <img src={`${env.apiBaseUrl}${ad.imageUrl}`} alt="" className="size-full object-cover" />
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
            {ad.expiresAt && (
              <p className="text-sm text-text">
                {t('expiresAtLabel')}: {new Date(ad.expiresAt).toLocaleDateString('ar')}
              </p>
            )}
          </section>
        )}

        {ad.status === 'Draft' && (
          <div className="flex flex-col gap-2 border-t border-surface-muted pt-5">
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
