
/* -------------------------------------------------------------------------- */
/* src/lib/api/index.ts                                                       */
/* Central API barrel exports                                                 */
/* -------------------------------------------------------------------------- */

export {
  request,
  setTokens,
  clearTokens,
  refreshAccessToken,

  authApi,
  profileApi,
  consentApi,
  consentsApi,
  referenceApi,

  assessmentApi,
  assessmentsApi,

  planningApi,

  planApi,
  plansApi,

  educationApi,
  journeyApi,
  milestonesApi,

  assistantApi,
  coverApi,

  supportApi,
  exportsApi,

  paymentApi,
  contributionsApi,
  withdrawalsApi,

  healthApi,

  profile,
  assessment,
  planning,
  plan,
  consent,
} from "../api";

export type {
  ApiError,

  TokenResponse,

  RegisterRequest,
  RegisterResponse,

  LoginRequest,
  LoginResponse,

  AuthPurpose,
  VerifyOTPRequest,
  VerifyOTPResponse,

  OtpResendRequest,
  OtpResendResponse,

  ForgotPasswordRequest,
  ResetPasswordRequest,
  LogoutRequest,

  PlanStrategy,
  ContributionFrequency,
  CreatePlanRequest,

  AssessmentRequest,
  AssessmentResponse,

  PlanningProjectRequest,
  PlanningProjectResponse,

  Hospital,
  HospitalsResponse,

  PlanResponse,
  CoverEnrolResponse,
  ContributionStatus,
  ContributionResponse,

  PlanStatus,
  PlanUpdateRequest,
  PlanProgressResponse,
  AbandonPlanResponse,


  StepUpPurpose,
  StepUpTokenRequest,
  StepUpTokenResponse,

} from "../api";

// Compatibility default export for existing imports.
export { authApi as default } from "../api";
