export const jobSeekerApplicationsAr = {
  pageTitle: 'طلباتي للوظائف',
  emptyList: 'لسه مقدّمتش على أي وظيفة',
  columnJob: 'الوظيفة',
  columnEmployer: 'الشركة',
  columnAppliedAt: 'تاريخ التقديم',
  columnStatus: 'الحالة',
  status: {
    // 2026-12-09: plain words for each step; every "no" reads the same gentle way.
    NotContacted: 'لسه بيتراجع',
    ContactedNotSuitable: 'متقبلتش المرة دي',
    ContactedInterviewScheduled: 'عندك مقابلة',
    Hired: 'اتقبلت',
  },
  withdrawn: 'تم الانسحاب',
  withdrawAction: 'انسحاب من التقديم',
  withdrawConfirm: 'عايز تنسحب من التقديم ده؟',
  // 2026-12-16: withdrawing cancels the booked interview too — say so before it happens.
  withdrawConfirmWithInterview: 'عايز تنسحب من التقديم ده؟ المقابلة اللي اتحددتلك هتتلغي، والشركة هيوصلها إنك انسحبت.',
  withdrawSuccess: 'انسحبت من التقديم',
  prevPage: 'السابق',
  nextPage: 'التالي',
  pageOf: 'صفحة {{current}} من {{total}}',
  applyAction: 'تقديم على الوظيفة',
  applySuccess: 'قدّمت على الوظيفة بنجاح',
  alreadyApplied: 'انت مقدّم على الوظيفة دي قبل كده',
  viewApplication: 'عرض طلبي',

  // Application detail page — confirmed 2026-12-02 (real complaint): clicking an application
  // used to go straight to the public job ad page, losing all application-specific context.
  backToList: 'عودة لطلباتي',
  notFound: 'طلب التقديم ده مش موجود.',
  viewJobAd: 'عرض إعلان الوظيفة',
}
