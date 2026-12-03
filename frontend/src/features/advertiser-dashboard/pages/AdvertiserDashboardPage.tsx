import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Pagination } from '@/shared/ui/Pagination'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { useMyCommercialAds } from '../api/advertiserDashboard.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { EmptyState } from '@/shared/ui/EmptyState'

const PAGE_SIZE = 20

/** The page an Advertiser lands on right after login — their own ads list plus a "create new ad"
 * CTA, same single-page simplicity as the advertiser account itself (no KYC/document step, unlike
 * Employer's own dashboard). */
export default function AdvertiserDashboardPage() {
  const { t } = useTranslation('advertiserDashboard')
  const user = useSessionStore((s) => s.user)

  // Audit 🟡 (2026-12-03): this used to show only the first 20 ads with no way to see the rest.
  const [pageIndex, setPageIndex] = useState(0)
  const { data: ads, isLoading } = useMyCommercialAds({ pageIndex, pageSize: PAGE_SIZE })

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader
        title={t('dashboardGreeting', { name: user?.fullName ?? '' })}
        action={
          <Link to="/advertiser/commercial-ads/new">
            <Button variant="primary">{t('createAction')}</Button>
          </Link>
        }
      />

      {isLoading && <LoadingState />}

      {!isLoading && ads && ads.items.length === 0 && (
        <EmptyState
          message={t('emptyList')}
          action={
            <Link to="/advertiser/commercial-ads/new">
              <Button variant="primary" size="sm">
                {t('createAction')}
              </Button>
            </Link>
          }
        />
      )}

      {!isLoading && ads && ads.items.length > 0 && (
        <div className="flex flex-col gap-3">
          {ads.items.map((ad) => (
            <Link key={ad.id} to={`/advertiser/commercial-ads/${ad.id}`}>
              <Card className="flex flex-wrap items-center justify-between gap-3 transition-colors duration-150 hover:border-brand">
                <div className="flex flex-col gap-1">
                  <p className="font-semibold text-text">{ad.title}</p>
                  <p className="text-xs text-text-muted">{ad.officeName ?? '—'}</p>
                </div>
                <StatusTag domain="commercialAd" value={ad.status} label={t(`status.${ad.status}`)} />
              </Card>
            </Link>
          ))}
        </div>
      )}

      {ads && (
        <Pagination pageIndex={pageIndex} totalPages={ads.pagination.totalPages} onChange={setPageIndex} />
      )}
    </div>
  )
}
