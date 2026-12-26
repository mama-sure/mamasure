/* -------------------------------------------------------------------------- */
/* src/lib/api.ts                                                             */
/* Central MamaSure API client                                                */
/* -------------------------------------------------------------------------- */

const BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

const API_ROOT = BASE.replace(/\/api\/v1\/?$/, "");

type RequestOptions = RequestInit & {
  baseUrl?: string;
  skipAuth?: boolean;
  skipRefresh?: boolean;
};

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export type ApiError = Error & {
  status?: number;
  code?: string;
  fields?: Record<string, string | string[]>;
  retryAfter?: number;
};

export type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  is_new_user: boolean;
};

export type RegisterRequest = {
  phone_e164: string;
  password: string;
  full_name: string;
  email?: string;
  consent_terms?: boolean;
  consent_health?: boolean;
  consent_marketing?: boolean;
};

export type RegisterResponse = {
  user_id: string;
  otp_code: string;
  otp_expires_in_seconds: number;
};

export type LoginRequest = {
  phone_e164: string;
  password: string;
};

export type LoginResponse = {
  otp_code: string;
  otp_expires_in_seconds: number;
};

export type AuthPurpose =
  | "REGISTRATION"
  | "LOGIN"
  | "PASSWORD_RESET";

export type VerifyOTPRequest = {
  phone_e164: string;
  purpose: "REGISTRATION" | "LOGIN";
  code: string;
};

export type VerifyOTPResponse = TokenResponse;

export type OtpResendRequest = {
  phone_e164: string;
  purpose: AuthPurpose;
};

// Backend returns HTTP 204, not a JSON response.
export type OtpResendResponse = void;

export type ForgotPasswordRequest = {
  phone_e164: string;
};

export type ResetPasswordRequest = {
  phone_e164: string;
  code: string;
  new_password: string;
};

export type LogoutRequest = {
  session_id?: string;
};

export type StepUpPurpose =
  | "WITHDRAWAL"
  | "PASSWORD_RESET"
  | "PROFILE_CHANGE"
  | "MONEY_MOVEMENT"
  | "ADMIN_PERMISSIONS"
  | "ADMIN_SUSPEND";

export type StepUpTokenRequest = {
  purpose: StepUpPurpose;
};

export type StepUpTokenResponse = {
  step_up_token: string;
  expires_in: number;
};

export type PlanStrategy =
  | "CONTRIBUTION_BASED"
  | "GOAL_BASED";

export type ContributionFrequency =
  | "Daily"
  | "Weekly"
  | "Monthly"
  | "Custom";

export type CreatePlanRequest = {
  strategy: PlanStrategy;
  contribution_amount: number;
  frequency: ContributionFrequency;
  target_date?: string;
  edd?: string;
  facility_id?: string;
  idempotency_key: string;
};

export type PlanStatus =
  | "pending_first_payment"
  | "saving"
  | "fully_paid"
  | "admitted"
  | "invoiced"
  | "hospital_paid"
  | "closed"
  | "topup_due"
  | "cancelled";

export type PlanResponse = {
  id: string;
  type: "PACKAGE" | "GOAL";
  target_amount: number;
  saved: string;
  remaining: string;
  available_balance: string;
  suggested_instalment: number | null;
  status: PlanStatus;
  package: {
    id: string;
    list_price: number;
    client_price: number;
    hospital_cost: number;
  } | null;
};

export type AbandonPlanResponse = {
  plan_id: string;
  status: "cancelled";
  message: string;
};

export type PlanProgressResponse = {
  balance: string;
  projected_total: string;
  percent: number;
  next_due: string | null;
  pending: string[];
};

export type PlanUpdateRequest = {
  contribution_amount?: number;
  target_date?: string;
  edd?: string;
};

export type CoverEnrolResponse = {
  enrolment_id: string;
  status: string;
  enrolment_date: string;
  underwriter_id: string;
  key_facts_version: string;
};

export type CoverStatusResponse = {
  enrolled: boolean;
  enrolment_id: string | null;
  status: string | null;
  enrolment_date: string | null;
  key_facts_version: string | null;
  underwriter: string | null;
};

export type ContributionStatus =
  | "pending"
  | "success"
  | "failed";

export type ContributionResponse = {
  contribution_id: string;
  status: ContributionStatus;
  checkout_request_id: string | null;
  amount: string;
  fees: {
    joining_fee: string;
    platform_fee: string;
    total: string;
  };
  net_amount: string;
};

export type AssessmentRequest = {
  stage: "PREPARING" | "PREGNANT" | "AFTER";
  timeline_months?: number;
  needs?: string[];
  edd?: string;
  gestation_weeks?: number;
  health_cover?: "YES" | "NO" | "NOT_SURE";
  facility_id?: string;
  consent_health_data: boolean;
};

export type AssessmentResponse = {
  assessment_id: string;
  status: string;
};

export type PlanningProjectRequest = {
  strategy: PlanStrategy;
  contribution_amount: number;
  frequency: ContributionFrequency;
  interval_days?: number;
  target_date?: string;
  edd?: string;
  dry_run?: boolean;
};

export type PlanningProjectResponse = {
  valid: boolean;
  periods: number;
  projected_total: number;
  monthly_equivalent: number;
  cost_band_kes?: number[];
  warnings?: string[];
};

export type Hospital = {
  id: string;
  name: string;
  county: string;
  delivery_band_kes: [number, number];
};

export type HospitalsResponse = {
  count: number;
  items: Hospital[];
};

/* -------------------------------------------------------------------------- */
/* TOKEN STORAGE                                                              */
/* -------------------------------------------------------------------------- */

let refreshPromise: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem("mamasure_access");
  } catch {
    return null;
  }
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem("mamasure_refresh");
  } catch {
    return null;
  }
}

export function setTokens(
  accessToken: string,
  refreshToken?: string | null,
  expiresIn = 3600,
): void {
  if (typeof window === "undefined") return;

  if (!accessToken?.trim()) {
    throw new Error("An access token is required.");
  }

  try {
    localStorage.setItem("mamasure_access", accessToken);

    if (refreshToken?.trim()) {
      localStorage.setItem("mamasure_refresh", refreshToken);
    } else {
      localStorage.removeItem("mamasure_refresh");
    }
  } catch {
    throw new Error(
      "Unable to save your session. Please enable browser storage.",
    );
  }

  const maxAge = Math.max(60, Math.floor(expiresIn));

  document.cookie =
    `ms_auth=1; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem("mamasure_access");
    localStorage.removeItem("mamasure_refresh");
  } catch {
    // Browser storage may be unavailable.
  }

  document.cookie =
    "ms_auth=; path=/; max-age=0; SameSite=Lax";
}

/* -------------------------------------------------------------------------- */
/* ERROR HANDLING                                                             */
/* -------------------------------------------------------------------------- */

function createApiError(
  message: string,
  status?: number,
  body?: Record<string, unknown>,
): ApiError {
  const error = new Error(message) as ApiError;

  error.status = status;

  error.code =
    typeof body?.code === "string"
      ? body.code
      : typeof body?.error === "string"
        ? body.error
        : "UNKNOWN";

  if (body?.fields && typeof body.fields === "object") {
    error.fields = body.fields as Record<
      string,
      string | string[]
    >;
  }

  if (typeof body?.retry_after === "number") {
    error.retryAfter = body.retry_after;
  }

  return error;
}

async function parseErrorResponse(
  response: Response,
): Promise<ApiError> {
  const body = (await response.json().catch(() => ({}))) as
    Record<string, unknown>;

  let message =
    (typeof body.message === "string" && body.message) ||
    (typeof body.detail === "string" && body.detail) ||
    (typeof body.error === "string" && body.error) ||
    `Request failed with status ${response.status}.`;

  if (Array.isArray(body.detail)) {
    message = body.detail
      .map((item) => {
        if (typeof item === "string") return item;

        if (item && typeof item === "object") {
          const entry = item as Record<string, unknown>;

          return String(
            entry.msg ??
            entry.message ??
            "Invalid request.",
          );
        }

        return "Invalid request.";
      })
      .join(" ");
  }

  return createApiError(message, response.status, body);
}

/* -------------------------------------------------------------------------- */
/* URL AND RESPONSE HELPERS                                                   */
/* -------------------------------------------------------------------------- */

function getApiUrl(path: string, baseUrl?: string): string {
  const origin = (baseUrl ?? BASE).replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${origin}${normalizedPath}`;
}

function isAuthenticationEndpoint(path: string): boolean {
  return path.startsWith("/auth/");
}

async function parseSuccessResponse<T>(
  response: Response,
): Promise<T> {
  if (
    response.status === 204 ||
    response.headers.get("content-length") === "0"
  ) {
    return null as T;
  }

  const contentType =
    response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null as T;
  }

  return (await response.json()) as T;
}

/* -------------------------------------------------------------------------- */
/* TOKEN REFRESH                                                              */
/* -------------------------------------------------------------------------- */

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();

    if (!refreshToken) return null;

    const response = await fetch(`${BASE}/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        clearTokens();
        return null;
      }

      throw await parseErrorResponse(response);
    }

    const data =
      (await response.json().catch(() => null)) as
        Partial<TokenResponse> | null;

    if (
      !data ||
      typeof data.access_token !== "string" ||
      !data.access_token.trim() ||
      typeof data.refresh_token !== "string" ||
      !data.refresh_token.trim()
    ) {
      throw new Error(
        "The server returned an invalid session refresh response.",
      );
    }

    setTokens(
      data.access_token,
      data.refresh_token,
      data.expires_in ?? 3600,
    );

    return data.access_token;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

/* -------------------------------------------------------------------------- */
/* SHARED REQUEST FUNCTION                                                    */
/* -------------------------------------------------------------------------- */

export async function request<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    baseUrl,
    skipAuth = false,
    skipRefresh = false,
    headers,
    ...fetchOptions
  } = options;

  const url = getApiUrl(path, baseUrl);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const requestHeaders = new Headers(headers);

  const isFormData =
    typeof FormData !== "undefined" &&
    fetchOptions.body instanceof FormData;

  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }

  if (
    !isFormData &&
    fetchOptions.body !== undefined &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const token = skipAuth ? null : getAccessToken();

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  } else {
    requestHeaders.delete("Authorization");
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: requestHeaders,
  });

  const shouldRefresh =
    response.status === 401 &&
    !skipAuth &&
    !skipRefresh &&
    !isAuthenticationEndpoint(normalizedPath);

  if (shouldRefresh) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      const retryHeaders = new Headers(requestHeaders);

      retryHeaders.set(
        "Authorization",
        `Bearer ${newToken}`,
      );

      const retryResponse = await fetch(url, {
        ...fetchOptions,
        headers: retryHeaders,
      });

      if (!retryResponse.ok) {
        throw await parseErrorResponse(retryResponse);
      }

      return parseSuccessResponse<T>(retryResponse);
    }

    if (typeof window !== "undefined") {
      const pathname = window.location.pathname;

      if (
        pathname !== "/login" &&
        !pathname.startsWith("/verify") &&
        !pathname.startsWith("/register")
      ) {
        clearTokens();
        window.location.href = "/login";
      }
    }

    throw createApiError(
      "Your session has expired. Please log in again.",
      401,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return parseSuccessResponse<T>(response);
}

/* -------------------------------------------------------------------------- */
/* AUTHENTICATION                                                             */
/* -------------------------------------------------------------------------- */

export const authApi = {
  register: (body: RegisterRequest) =>
    request<RegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  login: (body: LoginRequest) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  verifyOTP: (body: VerifyOTPRequest) =>
    request<VerifyOTPResponse>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  resendOTP: (body: OtpResendRequest) =>
    request<OtpResendResponse>("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  forgotPassword: (
    phoneOrBody: string | ForgotPasswordRequest,
  ) => {
    const body =
      typeof phoneOrBody === "string"
        ? { phone_e164: phoneOrBody }
        : phoneOrBody;

    return request<void>("/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    });
  },

  resetPassword: (body: ResetPasswordRequest) =>
    request<void>("/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  refresh: refreshAccessToken,

  createStepUpToken: (body: StepUpTokenRequest) =>
    request<StepUpTokenResponse>("/auth/step-up-token", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  logout: (body?: LogoutRequest) =>
    request<void>("/auth/logout", {
      method: "POST",
      ...(body ? { body: JSON.stringify(body) } : {}),
    }),

  logoutAll: () =>
    request<void>("/auth/logout-all", {
      method: "POST",
    }),
};

/* -------------------------------------------------------------------------- */
/* PROFILE                                                                    */
/* -------------------------------------------------------------------------- */

export const profileApi = {
  get: () => request("/profile/me"),

  me: () => request("/profile/me"),

  update: (body: {
    full_name?: string;
    email?: string;
    stage?: string;
    county_id?: number;
    edd?: string;
  }) =>
    request("/profile/me", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};

/* -------------------------------------------------------------------------- */
/* CONSENT                                                                    */
/* -------------------------------------------------------------------------- */

export const consentApi = {
  setHealthData: (granted: boolean) =>
    request("/consents/health-data", {
      method: "PUT",
      body: JSON.stringify({ granted }),
    }),

  healthData: (granted: boolean) =>
    request("/consents/health-data", {
      method: "PUT",
      body: JSON.stringify({ granted }),
    }),
};

export const consentsApi = {
  healthData: consentApi.setHealthData,
};

/* -------------------------------------------------------------------------- */
/* REFERENCE DATA                                                             */
/* -------------------------------------------------------------------------- */

export const referenceApi = {
  hospitals: (q?: string, limit = 10) => {
    const params = new URLSearchParams();

    if (q?.trim()) params.set("q", q.trim());
    params.set("limit", String(limit));

    return request<HospitalsResponse>(
      `/hospitals/?${params.toString()}`,
      {
        baseUrl: BASE,
        skipAuth: true,
      },
    );
  },

  hospitalsSearch: (q?: string, limit = 10) =>
    referenceApi.hospitals(q, limit),

  costBands: () =>
    request("/counties/cost-bands", {
      baseUrl: BASE,
      skipAuth: true,
    }),
};

/* -------------------------------------------------------------------------- */
/* ASSESSMENTS                                                                */
/* -------------------------------------------------------------------------- */

export const assessmentApi = {
  create: (body: AssessmentRequest) =>
    request<AssessmentResponse>("/assessments/", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const assessmentsApi = assessmentApi;

/* -------------------------------------------------------------------------- */
/* PLANNING                                                                   */
/* -------------------------------------------------------------------------- */

export const planningApi = {
  project: (body: PlanningProjectRequest) =>
    request<PlanningProjectResponse>("/planning/project", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

/* -------------------------------------------------------------------------- */
/* PLANS                                                                      */
/* -------------------------------------------------------------------------- */

export const planApi = {
  create: (body: CreatePlanRequest) =>
    request<PlanResponse>("/plans/", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  get: (planId: string) =>
    request<PlanResponse>(
      `/plans/${encodeURIComponent(planId)}`,
    ),

  abandon: (planId: string) =>
    request<AbandonPlanResponse>(
      `/plans/${encodeURIComponent(planId)}`,
      {
        method: "DELETE",
      },
    ),

  update: (
    planId: string,
    body: PlanUpdateRequest,
  ) =>
    request<PlanResponse>(
      `/plans/${encodeURIComponent(planId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      },
    ),

  setFacility: (
    planId: string,
    facilityId: string | null,
  ) =>
    request<PlanResponse>(
      `/plans/${encodeURIComponent(planId)}/facility`,
      {
        method: "PATCH",
        body: JSON.stringify({
          facility_id: facilityId,
        }),
      },
    ),

  progress: (planId: string) =>
    request<PlanProgressResponse>(
      `/plans/${encodeURIComponent(planId)}/progress`,
    ),
};

export const plansApi = planApi;

/* -------------------------------------------------------------------------- */
/* EDUCATION                                                                  */
/* -------------------------------------------------------------------------- */

export const educationApi = {
  modules: (params?: {
    stage?: string;
    week?: number;
  }) => {
    const query = new URLSearchParams();

    if (params?.stage) query.set("stage", params.stage);

    if (params?.week !== undefined) {
      query.set("week", String(params.week));
    }

    const suffix = query.toString();

    return request(
      `/education/modules/${suffix ? `?${suffix}` : ""}`,
    );
  },
};

/* -------------------------------------------------------------------------- */
/* JOURNEY AND MILESTONES                                                     */
/* -------------------------------------------------------------------------- */

export const journeyApi = {
  milestones: () => request("/journey/milestones"),

  list: () => request("/journey/milestones"),

  mark: (milestoneId: string, done: boolean) =>
    request(
      `/journey/milestones/${encodeURIComponent(milestoneId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ done }),
      },
    ),

  toggle: (milestoneId: string, done: boolean) =>
    journeyApi.mark(milestoneId, done),
};

export const milestonesApi = journeyApi;

/* -------------------------------------------------------------------------- */
/* ASSISTANT                                                                  */
/* -------------------------------------------------------------------------- */

export const assistantApi = {
  query: (question: string | Record<string, unknown>) =>
    request("/assistant/query", {
      method: "POST",
      body: JSON.stringify(
        typeof question === "string"
          ? { question }
          : question,
      ),
    }),
};

/* -------------------------------------------------------------------------- */
/* COVER                                                                      */
/* -------------------------------------------------------------------------- */

export const coverApi = {
  status: () => request<CoverStatusResponse>("/cover/status"),

  enrol: (body: {
    plan_id: string;
    underwriter_id?: string;
    key_facts_accepted: boolean;
  }) =>
    request<CoverEnrolResponse>("/cover/enrol", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  cancel: (planId?: string) =>
    request("/cover/enrolment", {
      method: "DELETE",
      ...(planId
        ? {
            body: JSON.stringify({
              plan_id: planId,
            }),
          }
        : {}),
    }),
};

/* -------------------------------------------------------------------------- */
/* SUPPORT AND EXPORTS                                                        */
/* -------------------------------------------------------------------------- */

export const supportApi = {
  createTicket: (body: {
    subject: string;
    message: string;
    category?: string;
  }) =>
    request("/support/tickets", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  ticket: (body: {
    subject: string;
    message: string;
    category?: string;
  }) =>
    supportApi.createTicket(body),

  requestExport: (format: "JSON" | "CSV" = "JSON") =>
    request("/exports/", {
      method: "POST",
      body: JSON.stringify({ format }),
    }),

  getExport: (exportId: string) =>
    request(
      `/exports/${encodeURIComponent(exportId)}`,
    ),
};

export const exportsApi = {
  create: (format: "JSON" | "CSV" = "JSON") =>
    supportApi.requestExport(format),

  poll: (id: string) =>
    supportApi.getExport(id),
};

/* -------------------------------------------------------------------------- */
/* PAYMENTS                                                                   */
/* -------------------------------------------------------------------------- */

export const paymentApi = {
  initiateContribution: (body: {
    plan_id: string;
    amount: number;
    msisdn: string;
    idempotency_key: string;
  }) =>
    request<ContributionResponse>("/contributions/initiate", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  listContributions: (params?: {
    plan_id?: string;
    page?: number;
    page_size?: number;
  }) => {
    const query = new URLSearchParams();

    if (params?.plan_id) {
      query.set("plan_id", params.plan_id);
    }

    if (params?.page !== undefined) {
      query.set("page", String(params.page));
    }

    if (params?.page_size !== undefined) {
      query.set("page_size", String(params.page_size));
    }

    const suffix = query.toString();

    return request(
      `/contributions/${suffix ? `?${suffix}` : ""}`,
    );
  },

  getContribution: (id: string) =>
    request<ContributionResponse>(
      `/contributions/${encodeURIComponent(id)}`,
    ),

  quoteWithdrawal: (body: {
    plan_id: string;
    amount: number;
  }) =>
    request("/withdrawals/quote", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  initiateWithdrawal: (body: {
    plan_id: string;
    amount: number;
    step_up_token?: string;
    idempotency_key: string;
  }) =>
    request("/withdrawals/initiate", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  listWithdrawals: () =>
    request("/withdrawals/"),
};

export const contributionsApi = {
  initiate: paymentApi.initiateContribution,
  list: paymentApi.listContributions,
  get: paymentApi.getContribution,
};

export const withdrawalsApi = {
  initiate: paymentApi.initiateWithdrawal,
  quote: paymentApi.quoteWithdrawal,
  list: paymentApi.listWithdrawals,
};

/* -------------------------------------------------------------------------- */
/* HEALTH                                                                     */
/* -------------------------------------------------------------------------- */

export const healthApi = {
  check: () =>
    fetch(`${API_ROOT}/health`, {
      headers: {
        Accept: "application/json",
      },
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Health check failed: ${response.status}`,
        );
      }

      return response.json();
    }),
};

/* -------------------------------------------------------------------------- */
/* COMPATIBILITY ALIASES                                                      */
/* -------------------------------------------------------------------------- */

export const profile = profileApi;
export const assessment = assessmentApi;
export const planning = planningApi;
export const plan = planApi;
export const consent = consentApi;