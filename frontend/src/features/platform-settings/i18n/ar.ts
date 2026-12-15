export const platformSettingsAr = {
  nav: 'إعدادات المنصة',
  pageTitle: 'إعدادات المنصة',
  pageSubtitle: 'القيم دي بتتحكم في حاجات شغالة فعليًا في المنصة — غيّرها وانت متأكد.',
  settingLabel: {
    'advertisement.duration_days': 'مدة نشر إعلان الوظيفة (بالأيام)',
    'advertisement.default_fee_amount': 'القيمة المقترحة لرسوم الإعلان',
    'advertisement.default_fee_currency': 'العملة الافتراضية لرسوم الإعلانات',
    'platform.supported_currencies': 'العملات المتاحة',
  } as Record<string, string>,
  /** 2026-12-15: colloquial help per setting — the database seed's descriptions are formal and
   * only shown for a key that isn't listed here. */
  settingHelp: {
    'advertisement.duration_days': 'عدد الأيام اللي إعلان الوظيفة بيفضل منشور فيها قبل ما يقفل لوحده.',
    'advertisement.default_fee_amount': 'المبلغ اللي بيظهر مقترح للمكتب وهو بيأكد سداد إعلان — المكتب يقدر يغيّره لكل إعلان.',
    'advertisement.default_fee_currency': 'العملة اللي بتتحط لوحدها في رسوم الإعلانات.',
    'platform.supported_currencies': 'العملات اللي بتظهر في أي قائمة اختيار عملة في المنصة — اكتبهم مفصولين بفاصلة، زي EGP,USD.',
  } as Record<string, string>,
  editAction: 'تعديل',
  saveAction: 'حفظ',
  cancelAction: 'إلغاء',
  savedAt: 'آخر تعديل: {{date}}',
  updateError: 'حصل خطأ وإحنا بنحفظ الإعداد، جرب تاني.',
  saveSuccess: 'تم الحفظ بنجاح',
  emptyState: 'مفيش إعدادات متاحة دلوقتي.',
}
