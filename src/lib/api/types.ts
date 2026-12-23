
/* -------------------------------------------------------------------------- */
/* src/lib/api/types.ts                                                       */
/* Compatibility type exports                                                 */
/* The canonical definitions live in ../api.ts                                */
/* -------------------------------------------------------------------------- */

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