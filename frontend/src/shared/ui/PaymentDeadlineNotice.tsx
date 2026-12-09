import { formatDateTime } from '@/shared/lib/arabicDates'

/**
 * 2026-12-09 (product owner): an approved ad must be paid within 3 days or it stops (off the public
 * list) until the office records the payment — the server's UnpaidJobAdvertisements. This box warns
 * the company (owner and staff) and the office on the ad's page.
 */
export function PaymentDeadlineNotice({
  status,
  hasPayment,
  paymentDueAt,
  stoppedForNonPaymentAt,
  audience,
  paymentContactPhone,
}: {
  status: string
  hasPayment: boolean
  paymentDueAt?: string | null
  stoppedForNonPaymentAt?: string | null
  audience: 'company' | 'office'
  paymentContactPhone?: string | null
}) {
  if (hasPayment) return null
  const contact =
    audience === 'company' && paymentContactPhone ? (
      <p className="text-sm text-text">
        للسداد تواصل مع المكتب على <bdi dir="ltr" className="font-semibold">{paymentContactPhone}</bdi>.
      </p>
    ) : null

  if (status === 'ApprovedAwaitingPayment' && stoppedForNonPaymentAt) {
    return (
      <section role="alert" className="flex flex-col gap-1.5 rounded-md border border-danger/30 bg-danger/5 p-4">
        <p className="text-sm font-bold text-danger">الإعلان متوقف لعدم السداد</p>
        <p className="text-sm text-text">
          الإعلان مبقاش ظاهر للباحثين من {formatDateTime(stoppedForNonPaymentAt)}، لأن سداده متأكدش خلال 3 أيام من الموافقة.{' '}
          {audience === 'company'
            ? 'أول ما المكتب يأكّد السداد هيرجع يتنشر على طول.'
            : 'أول ما تأكّد السداد هيرجع يتنشر على طول.'}
        </p>
        {contact}
      </section>
    )
  }

  if (status === 'Published' && paymentDueAt) {
    return (
      <section role="status" className="flex flex-col gap-1.5 rounded-md border border-warning/30 bg-warning/5 p-4">
        <p className="text-sm font-bold text-warning">لازم السداد قبل {formatDateTime(paymentDueAt)}</p>
        <p className="text-sm text-text">
          {audience === 'company'
            ? 'لو السداد متأكدش لحد الوقت ده، الإعلان هيتوقف تلقائي ومش هيظهر للباحثين لحد ما تدفع. وبعد السداد بتقدر تشوف بيانات تواصل المتقدمين وتسجّل نتيجة التواصل معاهم.'
            : 'لو السداد متأكدش لحد الوقت ده، الإعلان هيتوقف تلقائي ومش هيظهر للباحثين، ويرجع أول ما تأكّد السداد.'}
        </p>
        {contact}
      </section>
    )
  }

  return null
}
