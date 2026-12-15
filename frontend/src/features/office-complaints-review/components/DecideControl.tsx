import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  ComplaintSubjectTypeCode,
  OfficeDecisionTypeCode,
} from '../types/officeComplaintReview.types'
import { Button } from '@/shared/ui/Button'
import { TextArea } from '@/shared/ui/TextInput'

export function DecideControl({
  subjectType,
  subjectIsBlocked,
  isSubmitting,
  error,
  onDecide,
}: {
  subjectType: ComplaintSubjectTypeCode
  /** null/undefined = unknown → both buttons, as before. */
  subjectIsBlocked?: boolean | null
  isSubmitting: boolean
  error?: string
  onDecide: (decisionType: OfficeDecisionTypeCode, reason: string) => void
}) {
  const { t } = useTranslation('officeComplaintReview')
  const [decisionType, setDecisionType] = useState<OfficeDecisionTypeCode | null>(null)
  const [reason, setReason] = useState('')

  // Confirmed 2026-12-03: the backend supports cooperation stop/resume for an Employer subject —
  // the UI used to say "not supported", leaving no action for the 3-complaints employer case.
  const isEmployer = subjectType === 'Employer'
  const negative: OfficeDecisionTypeCode = isEmployer ? 'StopCooperation' : 'Suspend'
  const positive: OfficeDecisionTypeCode = isEmployer ? 'ResumeCooperation' : 'Reinstate'
  const label = (d: OfficeDecisionTypeCode) =>
    ({
      Suspend: t('decideSuspend'),
      Reinstate: t('decideReinstate'),
      StopCooperation: t('decideStopCooperation'),
      ResumeCooperation: t('decideResumeCooperation'),
    })[d]

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-text">{t('decideSection')}</h3>
      <p className="text-xs text-text-muted">{t('decideHint')}</p>

      {!decisionType && (
        <div className="flex gap-2">
          {subjectIsBlocked !== true && (
            <Button variant="danger" onClick={() => setDecisionType(negative)}>
              {label(negative)}
            </Button>
          )}
          {subjectIsBlocked !== false && (
            <Button variant="primary" onClick={() => setDecisionType(positive)}>
              {label(positive)}
            </Button>
          )}
        </div>
      )}

      {decisionType && (
        <div className="flex flex-col gap-3 rounded-md border border-danger/40 p-3">
          <TextArea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t('reasonPlaceholder')}
            rows={2}
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex gap-2">
            <Button
              variant="danger"
              disabled={isSubmitting || !reason.trim()}
              loading={isSubmitting}
              loadingText="جارِ التنفيذ..."
              onClick={() => onDecide(decisionType, reason.trim())}
            >
              {label(decisionType)}
            </Button>
            <Button variant="secondary" onClick={() => setDecisionType(null)}>
              {t('cancel')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
