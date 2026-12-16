/** Maps a notification to the page it's about, mirroring the relatedType/relatedId each backend
 * call site sends (Tawzeef.Application's various *Service.cs files — see each eventType's own
 * notificationService.CreateAsync/CreateForOfficeAdminsAsync/CreateForAllOfficeStaffAsync call for
 * the source of truth). eventType alone picks the right destination in every case except
 * 'Interview.ReminderDayBefore', which the backend sends with the exact same eventType/relatedType
 * to both the job seeker and the employer — `viewerRole` breaks that one tie.
 *
 * Three self-report event types (JobSeekerEmployment.CheckIn, HiringFollowUp.CheckIn,
 * Interview.SeekerFeedbackRequest) return null on purpose — NotificationResponseActions already
 * renders the real action for those inline, a navigation link would just be a second, confusing
 * way to do the same thing. Anything else unrecognized also returns null (no link) rather than a
 * guessed route — a wrong link is worse than no link. */
export function getNotificationLink(
  notification: { eventType: string; relatedType: string | null; relatedId: string | null },
  viewerRole: string | null,
): string | null {
  const { eventType, relatedType, relatedId } = notification
  if (!relatedId) return null

  // 2026-12-08: a copy of a data-entry worker's notification, sent to the office's data-entry
  // staff ("DataEntry." + the original event) — always about that worker.
  if (eventType.startsWith('DataEntry.') && relatedType === 'JobSeekerProfile')
    return `/office/data-entry/workers/${relatedId}`

  switch (eventType) {
    // --- Job seeker recipient ---
    // 2026-12-09: the flow sends the application itself → open its steps.
    case 'JobApplication.StatusChanged':
    case 'Interview.Scheduled':
    case 'Interview.StatusChanged':
      return relatedType === 'JobApplication' ? `/my-applications/${relatedId}` : '/my-applications'
    case 'JobAdvertisement.NewInCategory':
      return `/jobs/${relatedId}`
    case 'JobSeekerDocument.Approved':
    case 'JobSeekerDocument.Rejected':
    case 'JobSeekerProfile.Approved':
    case 'JobSeekerProfile.Rejected':
    case 'JobSeekerProfile.Suspended':
    case 'JobSeekerProfile.Reinstated':
      return '/profile'

    // --- Employer recipient ---
    // 2026-12-09: answered on the applicant's page (older ones point at the report → dashboard).
    case 'HiringFollowUp.EmployerCheckIn':
    case 'Interview.ResultReminder': // 2026-12-15: "سجّل نتيجة المقابلة"
      return relatedType === 'JobApplication' ? `/employer/applications/${relatedId}` : '/employer/dashboard'
    case 'JobApplication.PendingReminder':
    case 'JobApplication.Submitted':
    case 'JobApplication.Withdrawn': // 2026-12-16
      return `/employer/job-advertisements/${relatedId}/applicants`
    case 'JobAdvertisement.ExpiringSoon':
    case 'JobAdvertisement.Approved':
    case 'JobAdvertisement.Rejected':
    case 'JobAdvertisement.Published':
      return `/employer/job-advertisements/${relatedId}`
    case 'EmployerDocument.Approved':
    case 'EmployerDocument.Rejected':
    case 'EmployerProfile.Approved':
    case 'EmployerProfile.Rejected':
    case 'EmployerProfile.DocumentsRequired':
    case 'EmployerProfile.MissingData':
    case 'EmployerCooperation.Stopped':
    case 'EmployerCooperation.Resumed':
      return '/company-profile'

    // --- Shared (either role can be the submitter, same destination either way) ---
    case 'Suggestion.Responded':
      return '/suggestions'
    case 'Complaint.Resolved':
    case 'Complaint.Rejected':
      return '/complaints'

    // --- Office recipient ---
    case 'JobAdvertisement.Submitted':
    case 'JobAdvertisement.ReSubmitted':
      return `/office/job-advertisements/${relatedId}`
    case 'JobSeeker.Submitted':
    case 'JobSeeker.ReSubmitted':
    case 'JobSeekerEmployment.Started':
    case 'JobSeekerEmployment.LeftJob':
      return `/office/job-seekers/${relatedId}`
    case 'Employer.Submitted':
    case 'Employer.ReSubmitted':
      return `/office/employers/${relatedId}`
    case 'Suggestion.Submitted':
      return `/office/suggestions/${relatedId}`
    case 'Complaint.ThresholdReached':
      return relatedType === 'Employer' ? `/office/employers/${relatedId}` : `/office/job-seekers/${relatedId}`
    case 'OfficeReview.PendingBacklog':
      return '/office/dashboard'
    // 2026-12-09: the company hired someone through the flow.
    case 'JobApplication.Hired':
      return `/office/applications/${relatedId}`
    case 'HiringFollowUp.Overdue':
      return '/office/hiring-follow-ups'
    case 'OfficeAccounts.MonthlyReview':
      return '/office/accounts'
    case 'CommercialAd.Submitted':
      return `/office/commercial-ads/${relatedId}`

    // --- Advertiser recipient ---
    case 'CommercialAd.Approved':
    case 'CommercialAd.Rejected':
    case 'CommercialAd.Published':
      return `/advertiser/commercial-ads/${relatedId}`

    // --- Ambiguous eventType (same string sent to two different roles) ---
    case 'Interview.ReminderDayBefore':
      return viewerRole === 'JobSeeker' ? '/my-applications' : '/employer/job-advertisements'

    default:
      return null
  }
}
