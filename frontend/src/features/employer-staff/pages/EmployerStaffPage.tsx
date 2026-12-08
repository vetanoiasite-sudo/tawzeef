import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { useEmployerActivity, useEmployerStaff, useInviteEmployerStaff, useRemoveEmployerStaff } from '../api/employerStaff.queries'
import type { EmployerStaffMember } from '../types/employerStaff.types'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { LoadingState } from '@/shared/ui/LoadingState'
import { EmptyState } from '@/shared/ui/EmptyState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

type Tab = 'members' | 'activity'

/** موظفين الشركة (2026-12-08): the owner invites up to 5 staff (after an office approved the
 * company), stops them, and sees who in the company did what. */
export default function EmployerStaffPage() {
  const { t } = useTranslation('employerStaff')
  const [tab, setTab] = useState<Tab>('members')

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title={t('pageTitle')} />
      <p className="-mt-2 text-sm text-content-secondary">{t('subtitle')}</p>

      <div role="tablist" className="flex gap-1">
        {(['members', 'activity'] as Tab[]).map((tb) => (
          <button
            key={tb}
            type="button"
            role="tab"
            aria-selected={tab === tb}
            onClick={() => setTab(tb)}
            className={clsx(
              'h-10 rounded-full px-4 text-sm font-semibold transition-colors',
              tab === tb ? 'bg-brand text-white' : 'bg-surface-muted text-content-secondary hover:bg-brand-soft hover:text-brand',
            )}
          >
            {t(`tabs.${tb}`)}
          </button>
        ))}
      </div>

      {tab === 'members' ? <Members /> : <Activity />}
    </div>
  )
}

function Members() {
  const { t } = useTranslation('employerStaff')
  const toast = useToast()
  const { data, isLoading } = useEmployerStaff()
  const invite = useInviteEmployerStaff()
  const remove = useRemoveEmployerStaff()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')

  if (isLoading || !data) return <LoadingState />

  function handleInvite(e: FormEvent) {
    e.preventDefault()
    invite.mutate(
      { fullName: fullName.trim(), email: email.trim() },
      {
        onSuccess: () => {
          setFullName('')
          setEmail('')
          toast.success(t('inviteSuccess'))
        },
      },
    )
  }

  function handleRemove(member: EmployerStaffMember) {
    const confirmText = member.status === 'Invited' ? t('cancelInviteConfirm') : t('stopConfirm')
    if (window.confirm(confirmText)) remove.mutate(member.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-content-primary">{t('inviteTitle')}</h2>
          <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-content-secondary">
            {t('seats', { used: data.usedSeats, max: data.maxStaff })}
          </span>
        </div>
        {data.canInvite ? (
          <form onSubmit={handleInvite} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextInput id="staffName" label={t('fullName')} value={fullName} onChange={(e) => setFullName(e.target.value)} />
              <TextInput id="staffEmail" type="email" dir="ltr" label={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {errorMessage(invite.error) && <p className="text-sm text-danger">{errorMessage(invite.error)}</p>}
            <Button
              type="submit"
              variant="primary"
              className="self-start"
              disabled={!fullName.trim() || !email.trim() || invite.isPending}
              loading={invite.isPending}
              loadingText="جارِ الإرسال..."
            >
              {t('send')}
            </Button>
          </form>
        ) : (
          <p className="rounded-200 bg-surface-muted p-3 text-sm text-content-secondary">
            {data.cannotInviteReason}
            {data.cannotInviteReason?.includes('يوافق') && (
              <>
                {' '}
                <Link to="/employer/dashboard" className="font-semibold text-brand hover:underline">
                  ←
                </Link>
              </>
            )}
          </p>
        )}
      </Card>

      {errorMessage(remove.error) && <p className="text-sm text-danger">{errorMessage(remove.error)}</p>}

      {data.members.length === 0 && <EmptyState message={t('empty')} />}

      <div className="flex flex-col gap-3">
        {data.members.map((m) => (
          <Card key={m.id} className={clsx('flex flex-wrap items-center justify-between gap-3', m.status === 'Revoked' && 'opacity-60')}>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="font-semibold text-content-primary">{m.fullName}</p>
              <p className="truncate text-sm text-content-tertiary" dir="ltr">{m.email}</p>
              <p className="text-xs text-content-secondary">
                {m.status === 'Invited' && m.inviteExpiresAt
                  ? t('inviteExpires', { date: new Date(m.inviteExpiresAt).toLocaleDateString('ar-EG') })
                  : m.joinedAt && t('joinedAt', { date: new Date(m.joinedAt).toLocaleDateString('ar-EG') })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={clsx(
                  'rounded-full px-2.5 py-1 text-xs font-medium',
                  m.status === 'Active' && 'bg-success/10 text-success',
                  m.status === 'Invited' && 'bg-brand-soft text-brand',
                  m.status === 'Revoked' && 'bg-surface-muted text-content-tertiary',
                )}
              >
                {t(`status.${m.status}`)}
              </span>
              {m.status !== 'Revoked' && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={remove.isPending && remove.variables === m.id}
                  onClick={() => handleRemove(m)}
                >
                  {m.status === 'Invited' ? t('cancelInvite') : t('stop')}
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function Activity() {
  const { t } = useTranslation('employerStaff')
  const { data, isLoading } = useEmployerActivity(true)

  if (isLoading) return <LoadingState />
  if (!data || data.length === 0) return <EmptyState message={t('activityEmpty')} />

  return (
    <Card className="p-0">
      <ol>
        {data.map((a, i) => (
          <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-primary px-4 py-3 text-sm last:border-b-0">
            <span className="text-content-primary">
              <span className="font-semibold">{a.byName ?? '—'}</span>
              {a.byOwner && <span className="ms-1 text-xs text-brand">({t('ownerTag')})</span>} {a.action}
            </span>
            <span className="text-xs text-content-tertiary">{new Date(a.at).toLocaleString('ar-EG')}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}
