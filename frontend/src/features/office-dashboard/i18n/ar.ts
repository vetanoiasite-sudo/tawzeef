export const officeDashboardAr = {
  dashboardNav: 'لوحة التحكم',
  dashboardGreeting: 'أهلًا بيك، {{name}}',
  dashboardSubtitle: 'نظرة سريعة على كل حاجة محتاجة متابعتك، وأماكن وصول سريع لباقي المكتب.',
  // Confirmed 2026-12-01: each card's big number is now the category's TOTAL — the
  // awaiting-review/new count moved to a small notification-style badge on the icon instead (see
  // OfficeDashboardPage.tsx's StatCard), so these labels no longer say "بانتظار المراجعة"/"جديدة"
  // themselves.
  jobSeekersLabel: 'طالبي عمل',
  employersLabel: 'أصحاب عمل',
  jobAdsLabel: 'الإعلانات الوظيفية',
  awaitingPaymentLabel: 'إعلانات بانتظار تأكيد السداد',
  commercialAdsLabel: 'الإعلانات التجارية',
  complaintsLabel: 'الشكاوى',
  suggestionsLabel: 'الاقتراحات',
  dueFollowUpsLabel: 'متابعات توظيف مستحقة',
  viewAction: 'عرض',
  needsAttentionSection: 'محتاج انتباهك',
  needsAttentionEmpty: 'مفيش حاجة محتاجة انتباهك دلوقتي — كله تمام.',
  // 2026-12-15: the waiting count written under each card (OfficeDashboardPage StatCard).
  waitingReview: 'مستني مراجعة: {{count}}',
  waitingNew: 'جديد: {{count}}',
  nothingWaiting: 'مفيش حاجة مستنية',
  quickLinksSection: 'الوصول السريع',
  quickNav: {
    jobAdsReview: 'مراجعة الإعلانات الوظيفية',
    commercialAdsReview: 'مراجعة الإعلانات التجارية',
    jobSeekersReview: 'مراجعة الباحثين عن عمل',
    employersReview: 'مراجعة أصحاب العمل',
    hiringFollowUps: 'متابعات التوظيف',
    complaints: 'شكاوى المكتب',
    suggestions: 'مراجعة الاقتراحات',
    officeUsers: 'مستخدمو المكتب',
    accounts: 'الحسابات المالية',
    jobAdPackages: 'باقات الإعلانات الوظيفية',
    commercialAdPackages: 'باقات الإعلانات التجارية',
    officeSettings: 'إعدادات المكتب',
    dataEntry: 'الداتا إنتري',
    reports: 'التقارير',
    myProfile: 'ملفي',
  },
}
