import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { jobRequirementsAr } from './jobRequirements.ar'

// Arabic-only, RTL (RBAC_PERMISSIONS.md §0 item 22) — one locale today, but the plumbing (and the
// namespace split) stays in place in case English is ever asked for, per
// docs/UI_UX_GUIDELINES.md §8.
export const defaultNS = 'common'

void i18n.use(initReactI18next).init({
  lng: 'ar',
  fallbackLng: 'ar',
  defaultNS,
  ns: ['common', 'validation', 'nav', 'jobRequirements'],
  resources: {
    ar: {
      common: {
        logout: 'تسجيل الخروج',
        welcomeUser: 'أهلًا، {{name}}',
        prevPage: 'السابق',
        nextPage: 'التالي',
        pageOf: 'صفحة {{current}} من {{total}}',
        cancel: 'إلغاء',
      },
      validation: {
        required: 'الخانة دي مطلوبة',
        phoneFormat: 'رقم الهاتف مش صحيح',
        egyptianMobile: 'اكتب رقم موبايل مصري صحيح: 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015',
        egyptianPhone: 'اكتب رقم موبايل أو أرضي مصري صحيح، زي 01012345678 أو 0235551234',
        nationalIdFormat: 'الرقم القومي لازم يكون 14 رقم',
        otpCodeFormat: 'اكتب الرمز اللي من 6 أرقام',
        emailFormat: 'البريد الإلكتروني مش صحيح',
        passwordTooShort: 'كلمة المرور لازم تكون 8 حروف على الأقل',
        passwordNeedsLetter: 'كلمة المرور لازم يكون فيها حرف واحد على الأقل',
        passwordNeedsDigit: 'كلمة المرور لازم يكون فيها رقم واحد على الأقل',
        passwordMismatch: 'كلمة المرور وتأكيدها مش زي بعض',
        tooLong: 'النص ده طويل أوي',
        invalidNumber: 'اكتب رقم صحيح',
        endDateBeforeStartDate: 'تاريخ النهاية لازم يكون بعد تاريخ البداية',
        dateInFuture: 'التاريخ ده لسه مجاش',
      },
      nav: {},
      jobRequirements: jobRequirementsAr,
    },
  },
  interpolation: { escapeValue: false },
})

// A feature registers its own namespace by calling this once, at module scope, from its own
// `i18n/` folder (PROJECT_ARCHITECTURE_FRONTEND.md §5) — this module stays feature-agnostic
// (§6) and never imports a feature's content itself.
export function registerNamespace(ns: string, resources: Record<string, unknown>) {
  i18n.addResourceBundle('ar', ns, resources, true, true)
}

export default i18n
