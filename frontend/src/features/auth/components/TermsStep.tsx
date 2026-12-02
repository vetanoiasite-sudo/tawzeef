import { useTranslation } from 'react-i18next'
import { TERMS_INTRO, TERMS_SECTIONS } from '../termsContent'
import { Button } from '@/shared/ui/Button'

/**
 * A full wizard step (not a link out to a separate page) — confirmed 2026-12-01: the product
 * owner wants terms acceptance presented the same way as "بيانات الحساب" or "المستندات", read
 * inline in the flow, not opened in a new tab from a checkbox. The scrollable text + its own
 * checkbox live together here; "متابعة" stays disabled until the box is checked.
 *
 * `checked`/`onCheckedChange` are controlled by the parent page (not local state) — confirmed
 * 2026-12-02: this step unmounts when the wizard moves forward to "المستندات" and remounts if the
 * user goes back, so local state was silently resetting the checkbox to unchecked on every
 * revisit even though the user had already agreed.
 */
export function TermsStep({
  checked,
  onCheckedChange,
  isSubmitting,
  onAgree,
  onBack,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  isSubmitting?: boolean
  onAgree: () => void
  onBack: () => void
}) {
  const { t } = useTranslation('auth')

  return (
    <div className="flex flex-col gap-4">
      <div className="max-h-[360px] overflow-y-auto rounded-200 border border-border-primary p-4">
        <div className="flex flex-col gap-3">
          {TERMS_INTRO.map((p, i) => (
            <p key={i} className="text-[14px] leading-7 text-content-secondary">
              {p}
            </p>
          ))}
          {TERMS_SECTIONS.map((section) => (
            <section key={section.heading} className="flex flex-col gap-1.5">
              <h3 className="text-[15px] font-bold text-content-primary">{section.heading}</h3>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-[14px] leading-7 text-content-secondary">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-[14px] font-bold text-content-primary">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-brand"
        />
        {t('termsStepCheckboxLabel')}
      </label>

      <div className="flex gap-2">
        <Button type="button" variant="primary" disabled={!checked || isSubmitting} onClick={onAgree}>
          {t('termsStepAgree')}
        </Button>
        <Button type="button" variant="secondary" onClick={onBack}>
          {t('termsStepBack')}
        </Button>
      </div>
    </div>
  )
}
