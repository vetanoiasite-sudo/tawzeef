import { Link } from 'react-router-dom'
import { TERMS_INTRO, TERMS_SECTIONS } from '../termsContent'

/** Public — reachable with no login, both from the registration wizard's TermsAgreement link
 * (opened in a new tab) and directly. */
export default function TermsPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/" className="text-sm font-bold text-brand hover:text-brand-hover hover:underline">
        عودة للرئيسية
      </Link>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-content-primary">الشروط والأحكام</h1>
        <p className="text-sm font-medium text-content-secondary">
          منصة توظيف القديسين – فرص العمل والتوظيف والتطوير المهني
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {TERMS_INTRO.map((p, i) => (
          <p key={i} className="text-[15px] leading-7 text-content-secondary">
            {p}
          </p>
        ))}
      </div>

      {TERMS_SECTIONS.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <h2 className="text-lg font-bold text-content-primary">{section.heading}</h2>
          {section.paragraphs.map((p, i) => (
            <p key={i} className="text-[15px] leading-7 text-content-secondary">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  )
}
