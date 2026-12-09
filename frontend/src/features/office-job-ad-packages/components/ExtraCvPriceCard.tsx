import { useState } from 'react'
import { ApiError } from '@/shared/api/types'
import { formatMoney } from '@/shared/lib/cvTopUps'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { TextInput } from '@/shared/ui/TextInput'
import { useToast } from '@/shared/ui/useToast'
import { useExtraCvPrice, useSetExtraCvPrice } from '../api/officeJobAdPackages.queries'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/**
 * 2026-12-09 (product owner): each office sets the price of one extra CV a company can buy for a
 * paid ad, beside upgrading to a higher package. Empty = the office doesn't sell extra CVs.
 */
export function ExtraCvPriceCard({ canEdit }: { canEdit: boolean }) {
  const toast = useToast()
  const { data } = useExtraCvPrice()
  const save = useSetExtraCvPrice()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')

  if (!data) return null
  const parsed = value.trim() === '' ? null : Number(value)
  const valid = parsed === null || (Number.isFinite(parsed) && parsed > 0)

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-text">سعر الـ CV الزيادة</p>
        {canEdit && !editing && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setValue(data.extraCvPrice != null ? String(data.extraCvPrice) : '')
              setEditing(true)
            }}
          >
            تعديل
          </Button>
        )}
      </div>
      <p className="text-sm text-text-muted">
        لما الشركة تخلّص الـ CVs اللي في باقتها، تقدر تشتري CVs زيادة بالسعر ده للـ CV الواحد، أو ترقّي الإعلان لباقة أعلى وتدفع الفرق.
        الزيادة بتتضاف بعد ما تأكّد السداد من صفحة الإعلان.
      </p>

      {!editing ? (
        <p className="text-sm font-semibold text-text">
          {data.extraCvPrice != null ? `${formatMoney(data.extraCvPrice, data.currency)} للـ CV` : 'مش بتبيع CVs زيادة (الترقية لباقة أعلى متاحة)'}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <TextInput
            id="extra-cv-price"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.5"
            label="السعر للـ CV الواحد (جنيه)"
            helperText="سيبه فاضي لو مش عايز تبيع CVs زيادة."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            error={!valid ? 'اكتب سعر أكبر من صفر أو سيبه فاضي.' : undefined}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              disabled={!valid}
              loading={save.isPending}
              onClick={() =>
                save.mutate(parsed, {
                  onSuccess: () => {
                    setEditing(false)
                    toast.success('سعر الـ CV الزيادة اتحفظ.')
                  },
                })
              }
            >
              حفظ
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>
              إلغاء
            </Button>
          </div>
          {errorMessage(save.error) && <p className="text-sm text-danger">{errorMessage(save.error)}</p>}
        </div>
      )}
    </Card>
  )
}
