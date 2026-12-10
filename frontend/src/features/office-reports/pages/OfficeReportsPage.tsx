import { useState } from 'react'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { ExcelDownloadButton } from '@/shared/ui/ExcelDownloadButton'

/** yyyy-MM-dd of a local calendar day (the office is in Egypt; the server reads these as Egypt dates). */
function iso(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function presets(today: Date) {
  const y = today.getFullYear()
  const m = today.getMonth()
  return [
    { label: 'الشهر ده', from: iso(new Date(y, m, 1)), to: iso(today) },
    { label: 'الشهر اللي فات', from: iso(new Date(y, m - 1, 1)), to: iso(new Date(y, m, 0)) },
    { label: 'آخر 3 شهور', from: iso(new Date(y, m - 2, 1)), to: iso(today) },
    { label: 'السنة دي', from: iso(new Date(y, 0, 1)), to: iso(today) },
  ]
}

const SHEETS = [
  { title: 'ملخص', body: 'طالبي العمل والشركات اللي سجّلوا واتوافق عليهم، الإعلانات اللي اتنشرت واتوقفت، التقديمات والمقابلات والتعيينات، الشكاوى والاقتراحات، والإيرادات.' },
  { title: 'الإيرادات بالشهر', body: 'الداخل من الإعلانات الوظيفية والتجارية والـ CVs الزيادة، والاستردادات، والصافي لكل شهر.' },
  { title: 'التوظيف بالإعلان', body: 'لكل إعلان: الشركة والقطاع والشواغر وعدد التقديمات والمقابلات والتعيينات ونسبة التعيين.' },
  { title: 'الطلب والعرض بالقطاع', body: 'لكل قطاع: الإعلانات والشواغر والتقديمات والتعيينات، وعدد طالبي العمل المتوافق عليهم فيه.' },
]

/**
 * "التقارير" (2026-12-10, product owner): a summary of the office for any period, downloaded as
 * one Excel file with several sheets. مدير الخدمة and أبونا (reports.view); others can be given it
 * from the staff page. Built on the server from the database; the download is on the audit log.
 */
export default function OfficeReportsPage() {
  const [today] = useState(() => new Date())
  const quick = presets(today)
  const [from, setFrom] = useState(() => iso(new Date(today.getFullYear(), today.getMonth(), 1)))
  const [to, setTo] = useState(() => iso(today))
  const valid = !!from && !!to && from <= to

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title="التقارير" />

      <Card className="flex flex-col gap-4">
        <p className="text-sm text-text-muted">اختار الفترة، وهينزل ملف Excel فيه تقرير المكتب عنها.</p>

        <div className="flex flex-wrap gap-2">
          {quick.map((p) => (
            <Button
              key={p.label}
              size="sm"
              variant={from === p.from && to === p.to ? 'primary' : 'secondary'}
              onClick={() => {
                setFrom(p.from)
                setTo(p.to)
              }}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput id="reportFrom" type="date" label="من يوم" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <TextInput id="reportTo" type="date" label="لحد يوم" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </div>
        {!valid && <p className="text-sm text-danger">لازم تاريخ البداية يكون قبل تاريخ النهاية.</p>}

        <div>
          <ExcelDownloadButton
            path="/api/office/exports/report"
            query={{ from, to }}
            label="تنزيل التقرير (Excel)"
            variant="primary"
            disabled={!valid}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold text-text">الملف فيه</h2>
        <ul className="flex flex-col gap-3">
          {SHEETS.map((s) => (
            <li key={s.title} className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-text">{s.title}</span>
              <span className="text-sm text-text-muted">{s.body}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
