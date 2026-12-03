import { useRef, useState, type ChangeEvent } from 'react'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

/** Same limits the server enforces on upload (appsettings Uploads:MaxFileSizeBytes = 2 MB, and
 * JobSeekerProfileService/EmployerProfileService's allowed types). Confirmed 2026-12-03: staging
 * used to accept anything, the real upload then failed after the account was created and the error
 * was swallowed — the seeker landed on the dashboard with the document silently missing. */
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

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
  const [fileError, setFileError] = useState<string | undefined>()

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    e.target.value = ''
    if (!selected) return
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setFileError('نوع الملف ده مش مدعوم — ارفع PDF أو صورة JPG/PNG أو ملف Word/Excel.')
      return
    }
    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setFileError('حجم الملف أكبر من 2 ميجابايت — صغّره أو ارفع صورة أوضح بحجم أقل.')
      return
    }
    setFileError(undefined)
    onSelect(selected)
  }

  return (
    <Card className="flex flex-col gap-2">
      <span className="font-medium text-text">{label}</span>
      <p className="text-sm text-text-muted">{file ? file.name : noFileLabel}</p>

      <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={handleFileChange} />
      <Button variant="secondary" onClick={() => inputRef.current?.click()} className="self-start">
        {file ? replaceLabel : selectLabel}
      </Button>
      {fileError && <p className="text-sm text-danger">{fileError}</p>}
      <p className="text-xs text-text-muted">{hint}</p>
    </Card>
  )
}
