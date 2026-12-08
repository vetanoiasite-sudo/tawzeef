import { httpClient } from '@/shared/api/httpClient'
import type {
  AcceptStaffInvitePayload,
  AuthResult,
  CheckRegistrationAvailabilityPayload,
  LoginPayload,
  OtpVerifiedResult,
  PublicOffice,
  RegisterAdvertiserPayload,
  RegisterEmployerPayload,
  RegisterJobSeekerPayload,
  RegistrationAvailability,
  RequestEmailOtpPayload,
  RequestOtpPayload,
  ResetPasswordPayload,
  VerifyEmailOtpPayload,
  VerifyOtpPayload,
} from '../types/auth.types'

export const authApi = {
  requestOtp: (payload: RequestOtpPayload) =>
    httpClient.post<null>('/api/auth/otp/request', payload),
  verifyOtp: (payload: VerifyOtpPayload) =>
    httpClient.post<OtpVerifiedResult>('/api/auth/otp/verify', payload),
  requestEmailOtp: (payload: RequestEmailOtpPayload) =>
    httpClient.post<null>('/api/auth/otp/email/request', payload),
  verifyEmailOtp: (payload: VerifyEmailOtpPayload) =>
    httpClient.post<OtpVerifiedResult>('/api/auth/otp/email/verify', payload),
  checkRegistrationAvailability: (payload: CheckRegistrationAvailabilityPayload) =>
    httpClient.post<RegistrationAvailability>('/api/auth/check-availability', payload),
  registerJobSeeker: (payload: RegisterJobSeekerPayload) =>
    httpClient.post<AuthResult>('/api/auth/register/job-seeker', payload),
  registerEmployer: (payload: RegisterEmployerPayload) =>
    httpClient.post<AuthResult>('/api/auth/register/employer', payload),
  registerAdvertiser: (payload: RegisterAdvertiserPayload) =>
    httpClient.post<AuthResult>('/api/auth/register/advertiser', payload),
  acceptStaffInvite: (payload: AcceptStaffInvitePayload) =>
    httpClient.post<AuthResult>('/api/auth/accept-staff-invite', payload),
  /** A company staff member joining from the employer's invite (2026-12-08). */
  acceptEmployerInvite: (payload: AcceptStaffInvitePayload) =>
    httpClient.post<AuthResult>('/api/auth/accept-employer-invite', payload),
  login: (payload: LoginPayload) => httpClient.post<AuthResult>('/api/auth/login', payload),
  resetPassword: (payload: ResetPasswordPayload) =>
    httpClient.post<null>('/api/auth/password/reset', payload),
  // Belongs here rather than a standalone offices feature — nothing beyond this dropdown needs
  // the office list yet (RBAC_PERMISSIONS.md §0 item 3).
  getPublicOffices: () => httpClient.get<PublicOffice[]>('/api/offices/public'),
}
