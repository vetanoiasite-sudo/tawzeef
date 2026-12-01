import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { CommercialAdForm } from '../components/CommercialAdForm'
import { useCreateCommercialAd, useMyAdvertiserOffices } from '../api/advertiserDashboard.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { LoadingState } from '@/shared/ui/LoadingState'

export default function CommercialAdCreatePage() {
  const { t } = useTranslation('advertiserDashboard')
  const navigate = useNavigate()
  const create = useCreateCommercialAd()
  const { data: offices, isLoading: officesLoading } = useMyAdvertiserOffices()

  // AdvertiserOfficeApplication rows are auto-approved at registration/submit — no office-side
  // vetting queue for this relationship exists (peppy-greeting-lighthouse.md's plan's noted
  // deviation) — but the filter still checks "Approved" explicitly rather than assuming every
  // office is usable, matching JobAdCreatePage's own convention.
  const approvedOffices = (offices ?? []).filter((o) => o.verificationStatus === 'Approved')

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/advertiser/dashboard" className="text-sm font-medium text-primary hover:underline">
        {t('backToDashboard')}
      </Link>
      <PageHeader title={t('createAction')} />

      {officesLoading && <LoadingState />}

      {!officesLoading && approvedOffices.length === 0 && (
        <Card className="flex flex-col gap-2 border-danger/30 bg-danger/5">
          <p className="text-sm font-medium text-danger">{t('noOfficesWarning')}</p>
        </Card>
      )}

      {!officesLoading && approvedOffices.length > 0 && (
        <Card>
          <CommercialAdForm
            offices={approvedOffices}
            isSubmitting={create.isPending}
            error={create.error instanceof ApiError ? create.error.messages[0] : undefined}
            onSubmit={(values) =>
              create.mutate(
                {
                  officeId: values.officeId,
                  commercialAdPackageId: values.commercialAdPackageId,
                  title: values.title,
                  clickThroughUrl: values.clickThroughUrl || undefined,
                  image: values.image,
                },
                {
                  onSuccess: (ad) => void navigate(`/advertiser/commercial-ads/${ad.id}`),
                },
              )
            }
          />
        </Card>
      )}
    </div>
  )
}
