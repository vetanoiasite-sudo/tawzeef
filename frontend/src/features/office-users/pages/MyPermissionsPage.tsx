import { useTranslation } from 'react-i18next'
import { useMyOfficePermissions } from '../api/officeUser.queries'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

/** "صلاحياتي" (2026-12-08): every office member sees their roles, the work each role expects of
 * them, and the exact permissions they hold — read straight from the server, so it always matches
 * what the backend allows. */
export default function MyPermissionsPage() {
  const { t } = useTranslation('officeUsers')
  const { data, isLoading, error } = useMyOfficePermissions()

  const groups = (data?.permissions ?? []).reduce<Record<string, string[]>>((acc, p) => {
    ;(acc[p.group] ??= []).push(p.label)
    return acc
  }, {})

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <BackToHomeLink />
      <PageHeader title={t('myPermissionsTitle')} />

      {isLoading && <LoadingState />}
      {error && <QueryErrorState error={error} />}

      {data && (
        <>
          {data.isFullAccess ? (
            <Card className="flex flex-col gap-2">
              <span className="self-start rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">{t('role.OfficeAdmin')}</span>
              <p className="text-sm text-text-muted">{t('adminHasAll')}</p>
            </Card>
          ) : (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-text">{t('myRolesHeading')}</h2>
              {data.templates.length === 0 && <p className="text-sm text-text-muted">{t('noRoles')}</p>}
              {data.templates.map((tpl) => (
                <Card key={tpl.code} className="flex flex-col gap-2">
                  <p className="font-semibold text-brand">{tpl.name}</p>
                  <p className="text-sm leading-6 text-text">{tpl.duties}</p>
                </Card>
              ))}
            </section>
          )}

          {!data.isFullAccess && (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-text">{t('myPermissionsHeading')}</h2>
              <Card className="flex flex-col gap-4">
                {Object.entries(groups).map(([group, labels]) => (
                  <div key={group} className="flex flex-col gap-1.5">
                    <p className="text-xs font-semibold text-text-muted">{group}</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {labels.map((label) => (
                        <li key={label} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-text">
                          {label}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {Object.keys(groups).length === 0 && <p className="text-sm text-text-muted">{t('noPermissions')}</p>}
              </Card>
            </section>
          )}
        </>
      )}
    </div>
  )
}
