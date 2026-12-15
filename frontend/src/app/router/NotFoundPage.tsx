import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/shared/ui/Button'

/** 2026-12-15 (UX review): the old page was a bare "404" line with no way out. Plain words, and
 * two ways back — the previous page and the home page (which sends a signed-in member to their
 * own home, see the "/" route). */
export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl font-black text-brand" aria-hidden="true">
        404
      </p>
      <h1 className="text-xl font-bold text-text">الصفحة دي مش موجودة</h1>
      <p className="max-w-sm text-sm text-text-muted">
        ممكن يكون اللينك غلط أو الصفحة اتشالت. ارجع للرئيسية وكمّل من هناك.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="primary">الرجوع للرئيسية</Button>
        </Link>
        <Button variant="secondary" onClick={() => void navigate(-1)}>
          الصفحة اللي فاتت
        </Button>
      </div>
    </div>
  )
}
