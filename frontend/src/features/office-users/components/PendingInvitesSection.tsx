import { ApiError } from '@/shared/api/types'
import { formatDate } from '@/shared/lib/arabicDates'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { useToast } from '@/shared/ui/useToast'
import { useCancelOfficeInvite, usePendingOfficeInvites, useResendOfficeInvite } from '../api/officeUser.queries'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/** "دعوات مستنية" (2026-12-15, product owner): invites that were sent but not accepted yet used to
 * appear nowhere, so the office couldn't tell who was invited and never joined. Each one shows
 * when it was sent and until when its link works; whoever may send it can resend a fresh link or
 * cancel it. Hidden entirely when there's nothing pending. */
export function PendingInvitesSection({ canInvite }: { canInvite: boolean }) {
  const toast = useToast()
  const { data: invites } = usePendingOfficeInvites()
  const resend = useResendOfficeInvite()
  const cancel = useCancelOfficeInvite()

  if (!invites || invites.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-base font-bold text-text">دعوات مستنية ({invites.length})</h2>
        <p className="text-sm text-text-muted">اتبعتت ولسه صاحبها مفعّلش حسابه من الرابط اللي وصله.</p>
      </div>

      {invites.map((invite) => {
        const roles = invite.role === 'OfficeAdmin' ? 'مدير الخدمة' : invite.templateNames.join(' + ') || 'موظف مكتب'
        const isResending = resend.isPending && resend.variables === invite.id
        const isCancelling = cancel.isPending && cancel.variables === invite.id
        return (
          <Card key={invite.id} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <p className="font-medium text-text">{invite.fullName}</p>
                <p className="text-sm text-text-muted" dir="ltr">{invite.email}</p>
                <p className="text-sm text-text">{roles}</p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  invite.isExpired ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-warning'
                }`}
              >
                {invite.isExpired ? 'الرابط صلاحيته خلصت' : 'مستنية التفعيل'}
              </span>
            </div>
            <p className="text-xs text-text-muted">
              اتبعتت يوم {formatDate(invite.sentAt)} —{' '}
              {invite.isExpired ? `الرابط خلص يوم ${formatDate(invite.expiresAt)}` : `الرابط شغال لحد ${formatDate(invite.expiresAt)}`}
            </p>
            {canInvite && invite.canManage && (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  loading={isResending}
                  disabled={isCancelling}
                  onClick={() => resend.mutate(invite.id, { onSuccess: () => toast.success('اتبعت رابط جديد على الإيميل — شغال 7 أيام.') })}
                >
                  إعادة إرسال الدعوة
                </Button>
                <Button
                  variant="ghost"
                  loading={isCancelling}
                  disabled={isResending}
                  onClick={() => {
                    if (!window.confirm(`تلغي دعوة ${invite.fullName}؟ الرابط اللي وصله مش هيشتغل تاني.`)) return
                    cancel.mutate(invite.id, { onSuccess: () => toast.success('اتلغت الدعوة.') })
                  }}
                >
                  إلغاء الدعوة
                </Button>
              </div>
            )}
            {resend.variables === invite.id && errorMessage(resend.error) && (
              <p className="text-sm text-danger">{errorMessage(resend.error)}</p>
            )}
            {cancel.variables === invite.id && errorMessage(cancel.error) && (
              <p className="text-sm text-danger">{errorMessage(cancel.error)}</p>
            )}
          </Card>
        )
      })}
    </section>
  )
}
