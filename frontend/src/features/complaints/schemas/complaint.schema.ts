import { z } from 'zod'

/** subjectKey = "<type>|<subjectId>|<officeId>" of one ComplaintSubjectOption — the user picks
 * the other party from a list instead of typing an internal id (2026-12-03). */
export const createComplaintSchema = z.object({
  subjectKey: z.string().min(1, 'validation:required'),
  complaintText: z.string().trim().min(10, 'complaints:complaintTooShort').max(2000, 'validation:tooLong'),
})
export type CreateComplaintFormValues = z.infer<typeof createComplaintSchema>
