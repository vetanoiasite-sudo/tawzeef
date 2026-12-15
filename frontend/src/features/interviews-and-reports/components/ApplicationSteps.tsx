import { useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { ApiError } from '@/shared/api/types'
import { formatDate, formatDateTime } from '@/shared/lib/arabicDates'
import { todayIso } from '@/shared/lib/jobSeekerRequiredFields'
import { STAGE_LABEL, isRejectedStage } from '@/shared/lib/applicationStages'
import { Button } from '@/shared/ui/Button'
import { TextArea, TextInput } from '@/shared/ui/TextInput'
import { useToast } from '@/shared/ui/useToast'
import {
  useCancelInterview,
  useRecordInterviewResult,
  useRejectApplicant,
  useReopenApplicant,
  useRespondEmployerFollowUp,
  useSetInterview,
} from '../api/interviewsAndReports.queries'
import type { ApplicationFlow, InterviewReport, RejectReason } from '../types/interviewsAndReports.types'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

type Mode = 'company' | 'office' | 'seeker'
type StepState = 'done' | 'current' | 'rejected' | 'todo'

const REJECT_REASONS: { value: RejectReason; label: string }[] = [
  { value: 'NotSuitable', label: 'مش مناسب للوظيفة' },
  { value: 'NoResponse', label: 'مردّش على التواصل' },
  { value: 'ApplicantDeclined', label: 'المتقدم اعتذر عن الوظيفة' },
]

/** yyyy-mm-ddThh:mm for a datetime-local input, in local time. */
function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * 2026-12-09 (product owner: "حسّن الفلو بتاع القبول والرفض"): one applicant's steps, in order —
 * التقديم → القرار (مقابلة أو رفض) → المقابلة ونتيجتها → التعيين والمتابعة. The company acts
 * on the current step right here (once the ad is paid); the office and the job seeker see the
 * same steps read-only.
 */
export function ApplicationSteps({ flow, mode }: { flow: ApplicationFlow; mode: Mode }) {
  const stage = flow.stage
  const canAct = mode === 'company' && flow.isAdPaid && !flow.withdrawnAt
  const rejectedBeforeInterview = ['ContactedRefused', 'NoResponseAfterContact', 'ApplicantDeclined'].includes(stage)
  const pastDecision = stage !== 'NotYetContacted' && !rejectedBeforeInterview
  const interviewDone = ['Hired', 'RejectedAfterInterview', 'DidNotAttendInterview'].includes(stage)

  const decisionState: StepState = rejectedBeforeInterview ? 'rejected' : pastDecision ? 'done' : flow.withdrawnAt ? 'todo' : 'current'
  const interviewState: StepState =
    stage === 'Hired' ? 'done'
      : stage === 'RejectedAfterInterview' || stage === 'DidNotAttendInterview' ? 'rejected'
        : stage === 'ContactedInterviewScheduled' ? 'current' : 'todo'
  const hireState: StepState = stage === 'Hired' ? 'done' : 'todo'

  return (
    <section className="flex flex-col gap-4 rounded-300 border border-border-primary bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-content-primary">{mode === 'seeker' ? 'مراحل تقديمك' : 'خطوات التعامل مع المتقدم'}</h2>
        {mode !== 'seeker' && <StageChip stage={stage} />}
      </div>

      {flow.withdrawnAt && (
        <p className="rounded-md border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          {mode === 'seeker' ? 'إنت سحبت التقديم ده' : 'المتقدم سحب التقديم'} يوم {formatDate(flow.withdrawnAt)}.
        </p>
      )}
      {mode === 'company' && !flow.isAdPaid && !flow.withdrawnAt && (
        <p className="rounded-md border border-warning/30 bg-warning/5 p-3 text-sm text-text">
          الخطوات دي (تحديد المقابلة والرفض والقبول) بتتفتح بعد ما المكتب يأكّد سداد الإعلان.
        </p>
      )}

      <ol className="flex flex-col">
        <Step n={1} state="done" title="التقديم">
          <p className="text-sm text-text-muted">قدّم يوم {formatDateTime(flow.appliedAt)}.</p>
        </Step>

        <Step n={2} state={decisionState} title={mode === 'seeker' ? 'مراجعة الشركة' : 'القرار: مقابلة ولا رفض؟'}>
          <DecisionStep flow={flow} mode={mode} canAct={canAct} />
        </Step>

        <Step n={3} state={interviewState} title="المقابلة ونتيجتها">
          <InterviewStep flow={flow} mode={mode} canAct={canAct} interviewDone={interviewDone} />
        </Step>

        <Step n={4} state={hireState} title={mode === 'seeker' ? 'الشغل' : 'التعيين والمتابعة بعد شهر'} last>
          <HireStep flow={flow} mode={mode} />
        </Step>
      </ol>
    </section>
  )
}

export function StageChip({ stage }: { stage: ApplicationFlow['stage'] }) {
  const tone =
    stage === 'Hired' ? 'bg-success/10 text-success'
      : stage === 'ContactedInterviewScheduled' ? 'bg-brand-soft text-brand'
        : isRejectedStage(stage) ? 'bg-danger/10 text-danger' : 'bg-surface-muted text-content-secondary'
  return <span className={clsx('rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap', tone)}>{STAGE_LABEL[stage]}</span>
}

function Step({ n, state, title, last = false, children }: { n: number; state: StepState; title: string; last?: boolean; children: ReactNode }) {
  const dot =
    state === 'done' ? 'bg-success text-white'
      : state === 'current' ? 'bg-brand text-white ring-4 ring-brand-soft'
        : state === 'rejected' ? 'bg-danger text-white' : 'bg-surface-muted text-content-tertiary'
  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <span aria-hidden className={clsx('flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold', dot)}>
          {state === 'done' ? '✓' : state === 'rejected' ? '✕' : n}
        </span>
        {!last && <span aria-hidden className="w-0.5 flex-1 bg-border-primary" />}
      </div>
      <div className={clsx('flex min-w-0 flex-1 flex-col gap-2', !last && 'pb-5')}>
        <p className={clsx('pt-1 font-semibold', state === 'todo' ? 'text-content-tertiary' : 'text-content-primary')}>{title}</p>
        {children}
      </div>
    </li>
  )
}

// ── Step 2: decision ──────────────────────────────────────────────────────────────────────────

function DecisionStep({ flow, mode, canAct }: { flow: ApplicationFlow; mode: Mode; canAct: boolean }) {
  const toast = useToast()
  const [open, setOpen] = useState<'interview' | 'reject' | null>(null)
  const reopen = useReopenApplicant(flow.applicationId)
  const stage = flow.stage

  if (mode === 'seeker') {
    if (stage === 'NotYetContacted') return <p className="text-sm text-text-muted">الشركة بتراجع تقديمك — هيوصلك إشعار أول ما يحصل جديد.</p>
    if (['ContactedRefused', 'NoResponseAfterContact', 'ApplicantDeclined'].includes(stage))
      return <p className="text-sm text-text-muted">الشركة اختارت متقدمين تانيين المرة دي. بالتوفيق في اللي جاي — فيه وظايف تانية مستنياك.</p>
    return <p className="text-sm text-text-muted">الشركة اختارتك للمقابلة.</p>
  }

  if (stage === 'NotYetContacted') {
    if (!canAct) return <p className="text-sm text-text-muted">{mode === 'office' ? 'الشركة لسه مقررتش.' : 'مستني قرارك.'}</p>
    return (
      <div className="flex flex-col gap-3">
        {open === null && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setOpen('interview')}>حدد مقابلة</Button>
            <Button variant="secondary" onClick={() => setOpen('reject')}>رفض</Button>
          </div>
        )}
        {open === 'interview' && <InterviewForm applicationId={flow.applicationId} onDone={() => setOpen(null)} />}
        {open === 'reject' && <RejectForm applicationId={flow.applicationId} onDone={() => setOpen(null)} />}
      </div>
    )
  }

  if (['ContactedRefused', 'NoResponseAfterContact', 'ApplicantDeclined'].includes(stage)) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-danger">{STAGE_LABEL[stage]}{flow.lastStatusChangedAt && ` — ${formatDate(flow.lastStatusChangedAt)}`}</p>
        {mode === 'company' && <p className="text-xs text-text-muted">الباحث وصله إشعار لطيف إن الشركة اختارت متقدمين تانيين، من غير السبب.</p>}
        {canAct && (
          <Button variant="ghost" size="sm" className="self-start" loading={reopen.isPending}
            onClick={() => reopen.mutate(undefined, { onSuccess: () => toast.success('رجع لـ"جديد".') })}>
            رجّعه لـ"جديد" (لو الرفض كان غلط)
          </Button>
        )}
      </div>
    )
  }

  return <p className="text-sm text-text-muted">اتحددت له مقابلة.</p>
}

function InterviewForm({ applicationId, initial, onDone }: { applicationId: string; initial?: { at: string | null; place: string | null }; onDone: () => void }) {
  const toast = useToast()
  const save = useSetInterview(applicationId)
  const [at, setAt] = useState(toLocalInput(initial?.at))
  const [place, setPlace] = useState(initial?.place ?? '')
  const [now] = useState(() => Date.now())
  const future = at !== '' && new Date(at).getTime() > now
  const valid = future && place.trim().length > 0
  return (
    <div className="flex flex-col gap-3 rounded-md border border-brand/20 bg-brand-softer p-3">
      <TextInput id={`at-${applicationId}`} type="datetime-local" label="ميعاد المقابلة" value={at} min={toLocalInput(new Date(now).toISOString())}
        onChange={(e) => setAt(e.target.value)} error={at !== '' && !future ? 'الميعاد لازم يكون جاي، مش فات.' : undefined} />
      <TextInput id={`place-${applicationId}`} label="المكان أو لينك المقابلة" value={place} onChange={(e) => setPlace(e.target.value)}
        helperText="العنوان بالتفصيل أو لينك الاجتماع — بيوصل للمتقدم في الإشعار." />
      <p className="text-xs text-text-muted">المتقدم هيوصله إشعار وإيميل بالميعاد والمكان، وتذكير قبلها بيوم.</p>
      {errorMessage(save.error) && <p className="text-sm text-danger">{errorMessage(save.error)}</p>}
      <div className="flex flex-wrap gap-2">
        <Button disabled={!valid} loading={save.isPending}
          onClick={() => save.mutate({ scheduledAt: at, locationOrMeetingDetails: place.trim() }, {
            onSuccess: () => { toast.success(initial ? 'اتغيّر ميعاد المقابلة.' : 'اتحددت المقابلة.'); onDone() },
          })}>
          {initial ? 'حفظ الميعاد الجديد' : 'تأكيد الميعاد'}
        </Button>
        <Button variant="secondary" onClick={onDone}>رجوع</Button>
      </div>
    </div>
  )
}

function RejectForm({ applicationId, onDone }: { applicationId: string; onDone: () => void }) {
  const toast = useToast()
  const reject = useRejectApplicant(applicationId)
  const [reason, setReason] = useState<RejectReason | null>(null)
  const [notes, setNotes] = useState('')
  return (
    <div className="flex flex-col gap-3 rounded-md border border-danger/20 bg-danger/5 p-3">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-text">سبب الرفض</legend>
        {REJECT_REASONS.map((r) => (
          <label key={r.value} className="flex items-center gap-2 text-sm text-text">
            <input type="radio" name={`reject-${applicationId}`} checked={reason === r.value} onChange={() => setReason(r.value)} />
            {r.label}
          </label>
        ))}
      </fieldset>
      <TextArea id={`reject-notes-${applicationId}`} label="ملاحظات (اختياري — بتشوفها الشركة والمكتب بس)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <p className="text-xs text-text-muted">المتقدم هيوصله إشعار لطيف إن الشركة اختارت متقدمين تانيين، من غير السبب.</p>
      {errorMessage(reject.error) && <p className="text-sm text-danger">{errorMessage(reject.error)}</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" disabled={!reason} loading={reject.isPending}
          onClick={() => reason && reject.mutate({ reason, notes: notes.trim() || undefined }, {
            onSuccess: () => { toast.success('اتسجّل الرفض.'); onDone() },
          })}>
          تأكيد الرفض
        </Button>
        <Button variant="secondary" onClick={onDone}>رجوع</Button>
      </div>
    </div>
  )
}

// ── Step 3: interview + result ────────────────────────────────────────────────────────────────

function InterviewStep({ flow, mode, canAct, interviewDone }: { flow: ApplicationFlow; mode: Mode; canAct: boolean; interviewDone: boolean }) {
  const toast = useToast()
  const [open, setOpen] = useState<'move' | 'result' | 'again' | null>(null)
  const cancel = useCancelInterview(flow.applicationId)
  const reopen = useReopenApplicant(flow.applicationId)
  const i = flow.interview
  const stage = flow.stage

  if (stage === 'ContactedInterviewScheduled' && i) {
    // 2026-12-15 (product owner): the result only once the interview time has passed (the API
    // refuses it before) — the company gets a reminder then.
    const timePassed = !i.scheduledAt || new Date(i.scheduledAt).getTime() <= Date.now()
    return (
      <div className="flex flex-col gap-3">
        <InterviewInfo at={i.scheduledAt} place={i.locationOrMeetingDetails} />
        {mode === 'seeker' && <p className="text-xs text-text-muted">هيوصلك تذكير قبل المقابلة بيوم. بالتوفيق!</p>}
        {canAct && open === null && (
          <div className="flex flex-wrap gap-2">
            {timePassed && <Button onClick={() => setOpen('result')}>سجّل نتيجة المقابلة</Button>}
            <Button variant="secondary" onClick={() => setOpen('move')}>تغيير الميعاد</Button>
            <Button variant="ghost" loading={cancel.isPending}
              onClick={() => cancel.mutate(undefined, { onSuccess: () => toast.success('اتلغت المقابلة.') })}>
              إلغاء المقابلة
            </Button>
          </div>
        )}
        {canAct && !timePassed && (
          <p className="text-xs text-text-muted">تقدر تسجّل نتيجة المقابلة بعد ميعادها — هيوصلك تنبيه أول ما الميعاد يعدّي.</p>
        )}
        {open === 'move' && <InterviewForm applicationId={flow.applicationId} initial={{ at: i.scheduledAt, place: i.locationOrMeetingDetails }} onDone={() => setOpen(null)} />}
        {open === 'result' && <ResultForm applicationId={flow.applicationId} onDone={() => setOpen(null)} />}
        {errorMessage(cancel.error) && <p className="text-sm text-danger">{errorMessage(cancel.error)}</p>}
      </div>
    )
  }

  if (interviewDone) {
    return (
      <div className="flex flex-col gap-2">
        {i && <InterviewInfo at={i.scheduledAt} place={i.locationOrMeetingDetails} muted />}
        {stage === 'Hired' && <p className="text-sm font-semibold text-success">{mode === 'seeker' ? 'مبروك، اتقبلت في الوظيفة' : 'حضر واتقبل'}</p>}
        {stage === 'RejectedAfterInterview' && (
          <p className="text-sm text-danger">{mode === 'seeker' ? 'الشركة اختارت متقدمين تانيين المرة دي. بالتوفيق في اللي جاي.' : 'حضر واترفض'}</p>
        )}
        {stage === 'DidNotAttendInterview' && <p className="text-sm text-danger">{mode === 'seeker' ? 'اتسجّل إنك محضرتش المقابلة.' : 'محضرش المقابلة'}</p>}
        {mode !== 'seeker' && flow.report && <ReportView report={flow.report} />}
        {canAct && stage === 'DidNotAttendInterview' && open !== 'again' && (
          <Button variant="secondary" size="sm" className="self-start" onClick={() => setOpen('again')}>حدد له ميعاد تاني</Button>
        )}
        {open === 'again' && <InterviewForm applicationId={flow.applicationId} onDone={() => setOpen(null)} />}
        {canAct && stage === 'RejectedAfterInterview' && (
          <Button variant="ghost" size="sm" className="self-start" loading={reopen.isPending}
            onClick={() => reopen.mutate(undefined, { onSuccess: () => toast.success('رجع لـ"جديد".') })}>
            رجّعه لـ"جديد" (لو الرفض كان غلط)
          </Button>
        )}
      </div>
    )
  }

  return <p className="text-sm text-content-tertiary">{mode === 'seeker' ? 'لو الشركة اختارتك هيتحدد لك ميعاد مقابلة هنا.' : 'بعد ما تحدد المقابلة.'}</p>
}

function InterviewInfo({ at, place, muted = false }: { at: string | null; place: string | null; muted?: boolean }) {
  return (
    <div className={clsx('flex flex-col gap-0.5 rounded-md p-3 text-sm', muted ? 'bg-surface-muted' : 'bg-brand-soft')}>
      <span className="font-semibold text-text">الميعاد: {at ? formatDateTime(at) : '—'}</span>
      {place && <span className="text-text-muted">المكان: {place}</span>}
    </div>
  )
}

function ResultForm({ applicationId, onDone }: { applicationId: string; onDone: () => void }) {
  const toast = useToast()
  const record = useRecordInterviewResult(applicationId)
  const [attended, setAttended] = useState<boolean | null>(null)
  const [accepted, setAccepted] = useState<boolean | null>(null)
  const [startDate, setStartDate] = useState(todayIso())
  const [strengths, setStrengths] = useState('')
  const [concerns, setConcerns] = useState('')
  const [notes, setNotes] = useState('')
  const valid = attended === false || (attended === true && accepted !== null && (accepted === false || startDate !== ''))

  return (
    <div className="flex flex-col gap-3 rounded-md border border-brand/20 bg-brand-softer p-3">
      <Choice legend="المتقدم حضر المقابلة؟" name={`att-${applicationId}`} value={attended}
        options={[{ v: true, label: 'أيوه حضر' }, { v: false, label: 'لأ، محضرش' }]} onChange={(v) => { setAttended(v); if (!v) setAccepted(null) }} />
      {attended === true && (
        <Choice legend="النتيجة" name={`acc-${applicationId}`} value={accepted}
          options={[{ v: true, label: 'مقبول — هيتعيّن' }, { v: false, label: 'مرفوض' }]} onChange={setAccepted} />
      )}
      {attended === true && accepted === true && (
        <TextInput id={`start-${applicationId}`} type="date" label="تاريخ بداية الشغل" value={startDate} onChange={(e) => setStartDate(e.target.value)}
          helperText="هيتسجّل إنه اتعيّن، والمكتب والمتقدم هيوصلهم إشعار، والمتابعة بتبدأ بعد شهر من التاريخ ده." />
      )}
      {attended !== null && (
        <details className="rounded-md border border-border-primary bg-surface p-3">
          <summary className="cursor-pointer text-sm font-semibold text-text">تقرير قصير عن المقابلة (اختياري)</summary>
          <div className="mt-3 flex flex-col gap-3">
            {attended && <TextArea id={`str-${applicationId}`} label="نقاط القوة" rows={2} value={strengths} onChange={(e) => setStrengths(e.target.value)} />}
            {attended && <TextArea id={`con-${applicationId}`} label="نقاط تحتاج اهتمام" rows={2} value={concerns} onChange={(e) => setConcerns(e.target.value)} />}
            <TextArea id={`notes-${applicationId}`} label="ملاحظات" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <p className="text-xs text-text-muted">التقرير بتشوفه الشركة والمكتب بس.</p>
          </div>
        </details>
      )}
      {attended === true && accepted === false && <p className="text-xs text-text-muted">المتقدم هيوصله إشعار لطيف من غير السبب.</p>}
      {errorMessage(record.error) && <p className="text-sm text-danger">{errorMessage(record.error)}</p>}
      <div className="flex flex-wrap gap-2">
        <Button disabled={!valid} loading={record.isPending}
          variant={attended === true && accepted === false ? 'danger' : 'primary'}
          onClick={() => attended !== null && record.mutate({
            attended,
            accepted: attended ? accepted ?? undefined : undefined,
            startDate: attended && accepted ? startDate : undefined,
            strengths: strengths.trim() || undefined,
            concerns: concerns.trim() || undefined,
            notes: notes.trim() || undefined,
          }, { onSuccess: () => { toast.success('اتسجّلت نتيجة المقابلة.'); onDone() } })}>
          حفظ النتيجة
        </Button>
        <Button variant="secondary" onClick={onDone}>رجوع</Button>
      </div>
    </div>
  )
}

function Choice<T extends boolean>({ legend, name, value, options, onChange }: {
  legend: string; name: string; value: T | null; options: { v: T; label: string }[]; onChange: (v: T) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold text-text">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.v)} className={clsx('flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm',
            value === o.v ? 'border-brand bg-brand-soft text-brand' : 'border-border-primary bg-surface text-text')}>
            <input type="radio" name={name} checked={value === o.v} onChange={() => onChange(o.v)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function ReportView({ report }: { report: InterviewReport }) {
  const rows = [
    ['نقاط القوة', report.strengths],
    ['نقاط تحتاج اهتمام', report.concerns],
    ['التوصية', report.recommendation],
    ['ملاحظات', report.notes],
  ].filter(([, v]) => v)
  if (rows.length === 0) return null
  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-border-primary p-3">
      <p className="text-xs font-semibold text-text-muted">تقرير المقابلة</p>
      {rows.map(([k, v]) => (
        <p key={k} className="text-sm text-text"><span className="text-text-muted">{k}: </span><span className="whitespace-pre-line">{v}</span></p>
      ))}
    </div>
  )
}

// ── Step 4: hire + one-month follow-up ────────────────────────────────────────────────────────

function HireStep({ flow, mode }: { flow: ApplicationFlow; mode: Mode }) {
  const toast = useToast()
  const respond = useRespondEmployerFollowUp(flow.applicationId)
  const [satisfied, setSatisfied] = useState<boolean | null>(null)
  const [notes, setNotes] = useState('')
  const [now] = useState(() => Date.now())
  const f = flow.followUp

  if (flow.stage !== 'Hired' || !f) {
    return <p className="text-sm text-content-tertiary">{mode === 'seeker' ? 'لو اتقبلت هيظهر هنا ميعاد بداية الشغل.' : 'بعد ما يتقبل في المقابلة.'}</p>
  }

  const due = new Date(f.dueAt).getTime() <= now
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-text">بداية الشغل: <span className="font-semibold">{formatDate(f.hiredAt)}</span></p>
      <p className="text-sm text-text-muted">
        المتابعة: {formatDate(f.dueAt)} — {f.status === 'Completed' ? 'خلصت' : due ? 'جه ميعادها' : 'لسه'}
      </p>
      {mode === 'company' && f.employerRespondedAt && (
        <p className="text-sm text-text">ردّك: {f.employerSatisfied ? 'راضي عن أدائه' : 'مش راضي عن أدائه'}{f.employerNotes && ` — ${f.employerNotes}`}</p>
      )}
      {mode === 'company' && !f.employerRespondedAt && f.status !== 'Completed' && due && (
        <div className="flex flex-col gap-3 rounded-md border border-brand/20 bg-brand-softer p-3">
          <Choice legend="عدى شهر — راضي عن أدائه؟" name={`sat-${flow.applicationId}`} value={satisfied}
            options={[{ v: true, label: 'أيوه راضي' }, { v: false, label: 'لأ' }]} onChange={setSatisfied} />
          <TextArea id={`fu-notes-${flow.applicationId}`} label="ملاحظات (لو ساب الشغل اكتب هنا)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          {errorMessage(respond.error) && <p className="text-sm text-danger">{errorMessage(respond.error)}</p>}
          <Button size="sm" className="self-start" disabled={satisfied === null} loading={respond.isPending}
            onClick={() => satisfied !== null && respond.mutate({ reportId: f.id, satisfied, notes: notes.trim() || undefined },
              { onSuccess: () => toast.success('اتسجّل ردّك.') })}>
            إرسال
          </Button>
        </div>
      )}
      {mode === 'office' && (
        <p className="text-xs text-text-muted">
          رد الشركة: {f.employerRespondedAt ? (f.employerSatisfied ? 'راضية' : 'مش راضية') : 'لسه'}{f.employerNotes && ` — ${f.employerNotes}`}
        </p>
      )}
    </div>
  )
}
