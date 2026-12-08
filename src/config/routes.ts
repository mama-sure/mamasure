export const ROUTES = {
  login: "/login",
  signup: "/signup",
  verifyPhone: (mode: "login" | "signup") => `/verify/phone?mode=${mode}`,
  verifyOtp: (mode: "login" | "signup") => `/verify/otp?mode=${mode}`,
  onboarding: {
    survey: "/onboarding/survey",
    journey: "/onboarding/journey",
    preparing: "/onboarding/preparing",
  },
  dashboard: "/dashboard",
} as const;

export type RouteKey = keyof typeof ROUTES;
export type OnboardingRouteKey = keyof typeof ROUTES.onboarding;