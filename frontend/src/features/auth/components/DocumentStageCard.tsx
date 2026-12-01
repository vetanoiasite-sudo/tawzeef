import { useRef, type ChangeEvent } from 'react'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

const ACCEPT =
  '.pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx,application/pdf,image/jpeg,image/png,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

/**
 * Stages a file locally — no upload here. Used only inside the registration wizard's "documents"
 * step, which now runs before the account exists (confirmed 2026-12-01: moved ahead of "بيانات
 * الحساب"), so the authenticated upload endpoint isn't available yet. The actual upload happens
 * right after the account is created, in the page's own onSuccess handler, using the File objects
 * this card collects. Unlike DocumentUploadCard/EmployerDocumentUploadCard (used on the real
 * profile pages afterward), this never talks to the server and has no review-status concept.
 */
export function DocumentStageCard({
  label,
  file,
  hint,
  noFileLabel,
  selectLabel,
  replaceLabel,
  onSelect,
}: {
  label: string
  file?: File
  hint: string
  noFileLabel: string
  selectLabel: string
  replaceLabel: string
  onSelect: (file: File) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (selected) onSelect(selected)
    e.target.value = ''
  }

  return (
    <Card className="flex flex-col gap-2">
      <span className="font-medium text-text">{label}</span>
      <p className="text-sm text-text-muted">{file ? file.name : noFileLabel}</p>

      <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={handleFileChange} />
      <Button variant="secondary" onClick={() => inputRef.current?.click()} className="self-start">
        {file ? replaceLabel : selectLabel}
      </Button>
      <p className="text-xs text-text-muted">{hint}</p>
    </Card>
  )
}
