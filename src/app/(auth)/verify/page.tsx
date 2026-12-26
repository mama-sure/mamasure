
"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  authApi,
  setTokens,
  clearTokens,
} from "@/lib/api";

import { Button, OtpInput } from "@/components/ui";
import { cn } from "@/lib/utils";
import { copyForError } from "@/lib/api/errors";
import { idleTracker } from "@/lib/idle-timeout";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type Purpose = "REGISTRATION" | "LOGIN" | "PASSWORD_RESET";
type Step = "otp" | "reset-password";

type ApiErrorLike = {
  status?: number;
  statusCode?: number;
  code?: string;
};

const OTP_DURATION = 300;
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 60;

const PURPOSES: Purpose[] = [
  "REGISTRATION",
  "LOGIN",
  "PASSWORD_RESET",
];

/* -------------------------------------------------------------------------- */
/* CONFIGURATION                                                              */
/* -------------------------------------------------------------------------- */

const PURPOSE_CONFIG: Record<
  Purpose,
  {
    title: string;
    subtitle: string;
    actionVerb: string;
    eyebrow: string;
  }
> = {
  REGISTRATION: {
    title: "Verify your account",
    subtitle: "We sent a 6-digit verification code to",
    actionVerb: "Verify and create account",
    eyebrow: "Create your account",
  },
  LOGIN: {
    title: "Verify your identity",
    subtitle: "We sent a 6-digit sign-in code to",
    actionVerb: "Verify and log in",
    eyebrow: "Secure sign in",
  },
  PASSWORD_RESET: {
    title: "Reset your password",
    subtitle: "We sent a 6-digit password reset code to",
    actionVerb: "Continue",
    eyebrow: "Account recovery",
  },
};

const JOURNEY = [
  {
    title: "Plan",
    description: "Set your maternal health savings goal.",
  },
  {
    title: "Prepare",
    description: "Build your plan at your own pace.",
  },
  {
    title: "Protect",
    description: "Keep your journey and account secure.",
  },
];

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6]";

/* -------------------------------------------------------------------------- */
/* UTILITIES                                                                  */
/* -------------------------------------------------------------------------- */

function isPurpose(value: unknown): value is Purpose {
  return (
    typeof value === "string" &&
    PURPOSES.includes(value as Purpose)
  );
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("254")) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }

  if (digits.length === 10 && digits.startsWith("0")) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }

  return phone;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining,
  ).padStart(2, "0")}`;
}

function isOtpRejection(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const apiError = error as ApiErrorLike;
  const status = apiError.status ?? apiError.statusCode;

  return status === 400 || status === 401 || status === 422;
}

function clearVerificationSession(): void {
  try {
    window.localStorage.removeItem("mamasure_phone");
    window.localStorage.removeItem("mamasure_purpose");
    window.localStorage.removeItem("mamasure_register_data");
    window.localStorage.removeItem("mamasure_login_data");
  } catch {
    // Storage cleanup is best effort.
  }
}

/* -------------------------------------------------------------------------- */
/* BRAND LOGO                                                                 */
/* -------------------------------------------------------------------------- */

function Logo() {
  return (
    <Link
      href="/"
      aria-label="Mama Sure home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-[#101B4D]",
        focusRing,
      )}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#E92B86] shadow-sm">
        <span className="text-2xl" aria-hidden="true">
          ♡
        </span>
      </span>

      <span>
        Mama<span className="text-[#E92B86]">sure</span>
      </span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* BRAND PANEL                                                                */
/* -------------------------------------------------------------------------- */

function BrandPanel() {
  return (
    <aside
      className="
        relative hidden min-h-[100dvh] w-full
        flex-col justify-between overflow-hidden
        bg-[linear-gradient(145deg,#F6EEFF_0%,#FFF0F7_58%,#FCE5F2_100%)]
        px-10 py-10
        lg:col-start-1 lg:row-start-1 lg:flex
        xl:px-14 xl:py-12
      "
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-24 h-80 w-80 rounded-full bg-[#E92B86]/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-28 h-96 w-96 rounded-full bg-[#7B19E6]/10 blur-3xl"
      />

      <div className="relative z-10">
        <Logo />

        <div className="mt-20 max-w-[440px] xl:mt-24">
          <span
            className="
              inline-flex items-center rounded-full
              border border-[#7B19E6]/15 bg-white/65
              px-3.5 py-1.5 text-[11px] font-bold
              uppercase tracking-[0.16em] text-[#7B19E6]
            "
          >
            Financial planning for maternal health
          </span>

          <h2
            className="
              mt-6 text-[clamp(36px,4vw,54px)]
              font-bold leading-[1.08]
              tracking-[-1.8px] text-[#101B4D]
              text-balance
            "
          >
            Your journey.
            <br />
            Your plan.
            <br />
            <span className="text-[#7B19E6]">
              Your peace of mind.
            </span>
          </h2>

          <p className="mt-5 max-w-[390px] text-[16px] leading-7 text-[#59627B]">
            Take a confident step towards preparing for the
            maternal health costs that matter.
          </p>
        </div>

        <div
          className="
            relative mt-12 max-w-[420px]
            rounded-[24px] border border-white/80
            bg-white/65 p-5
            shadow-[0_18px_50px_-32px_rgba(47,24,91,.35)]
            backdrop-blur-sm
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-2xl bg-[#FFF0F7]
                text-[#E92B86]
              "
            >
              <span className="text-xl" aria-hidden="true">
                👶
              </span>
            </div>

            <div>
              <p className="text-sm font-bold text-[#101B4D]">
                Every step counts
              </p>

              <p className="mt-0.5 text-xs leading-5 text-[#64748B]">
                A little preparation can make a meaningful difference.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-12">
        <p
          className="
            mb-5 text-[11px] font-bold uppercase
            tracking-[0.18em] text-[#7B19E6]
          "
        >
          Your Mama Sure journey
        </p>

        <ol className="space-y-5">
          {JOURNEY.map((item, index) => (
            <li key={item.title} className="flex items-start gap-4">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold",
                    index === 0
                      ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                      : "border-[#7B19E6]/20 bg-white/70 text-[#7B19E6]",
                  )}
                >
                  {index === 0 ? (
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        d="m4 10 4 4 8-8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </span>

                {index !== 2 && (
                  <span
                    aria-hidden="true"
                    className="mt-1 h-5 w-px bg-[#7B19E6]/20"
                  />
                )}
              </div>

              <div className="pt-0.5">
                <p className="text-sm font-bold text-[#101B4D]">
                  {item.title}
                </p>

                <p className="mt-0.5 text-xs leading-5 text-[#64748B]">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-xs font-semibold tracking-wide text-[#7B19E6]">
          PLAN. PREPARE. PROTECT.
        </p>
      </div>

      <p className="relative z-10 mt-8 text-[11px] leading-5 text-[#788099]">
        Mama Sure helps you plan and prepare for maternal health costs.
      </p>
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/* VERIFICATION PAGE                                                          */
/* -------------------------------------------------------------------------- */

export default function VerifyPage() {
  const router = useRouter();

  /* ------------------------------------------------------------------------ */
  /* SESSION                                                                   */
  /* ------------------------------------------------------------------------ */

  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState<Purpose>("REGISTRATION");
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionValid, setSessionValid] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedPhone =
          window.localStorage.getItem("mamasure_phone") ?? "";

        const storedPurpose =
          window.localStorage.getItem("mamasure_purpose");

        const normalizedPhone = storedPhone.trim();

        setPhone(normalizedPhone);

        if (normalizedPhone && isPurpose(storedPurpose)) {
          setPurpose(storedPurpose);
          setSessionValid(true);
        } else {
          setSessionValid(false);
        }
      } catch {
        setPhone("");
        setSessionValid(false);
      } finally {
        setSessionReady(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  /* ------------------------------------------------------------------------ */
  /* OTP STATE                                                                 */
  /* ------------------------------------------------------------------------ */

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const [seconds, setSeconds] = useState(OTP_DURATION);
  const [step, setStep] = useState<Step>("otp");
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  /* ------------------------------------------------------------------------ */
  /* PASSWORD RESET STATE                                                      */
  /* ------------------------------------------------------------------------ */

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const config = PURPOSE_CONFIG[purpose];

  const isLocked =
    lockedUntil !== null && currentTime < lockedUntil;

  const formattedTime = formatTime(seconds);

  const passwordError = useMemo(() => {
    if (!newPassword) {
      return "Enter a new password.";
    }

    if (newPassword.length < 8) {
      return "Use at least 8 characters.";
    }

    if (!/[A-Z]/.test(newPassword)) {
      return "Add at least one uppercase letter.";
    }

    if (!/[0-9]/.test(newPassword)) {
      return "Add at least one number.";
    }

    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      return "Add at least one special character.";
    }

    return null;
  }, [newPassword]);

  const passwordsMatch =
    newPassword.length > 0 &&
    newPassword === confirmPassword;

  /* ------------------------------------------------------------------------ */
  /* OTP COUNTDOWN                                                             */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (seconds <= 0 || step !== "otp") {
      return;
    }

    const timer = window.setTimeout(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [seconds, step]);

  /* ------------------------------------------------------------------------ */
  /* LOCKOUT TIMER                                                             */
  /* ------------------------------------------------------------------------ */

    useEffect(() => {
      if (lockedUntil === null) {
        return;
      }

      const updateLockout = () => {
        const now = Date.now();

        setCurrentTime(now);

        if (now >= lockedUntil) {
          setLockedUntil(null);
          setAttemptsLeft(MAX_ATTEMPTS);
          setError("");
        }
      };

      const timer = window.setInterval(updateLockout, 1000);

      return () => window.clearInterval(timer);
    }, [lockedUntil]);

  /* ------------------------------------------------------------------------ */
  /* VERIFY OTP                                                                */
  /* ------------------------------------------------------------------------ */

  const handleVerify = useCallback(async () => {
    if (
      code.length !== 6 ||
      loading ||
      !phone ||
      !sessionValid ||
      isLocked ||
      seconds <= 0
    ) {
      return;
    }

    setError("");

    /*
     * Password-reset OTPs must not be sent to /auth/verify-otp.
     * That endpoint creates an authenticated session.
     *
     * The password-reset endpoint validates the OTP and changes
     * the password atomically.
     */
    if (purpose === "PASSWORD_RESET") {
      setStep("reset-password");
      return;
    }

    setLoading(true);

    try {
      const response = await authApi.verifyOTP({
        phone_e164: phone,
        purpose,
        code,
      });

      const accessToken = response.access_token?.trim();
      const refreshToken = response.refresh_token?.trim();

      if (!accessToken || !refreshToken) {
        throw new Error(
          "Your code was accepted, but the server did not return a complete authentication session. Please try again.",
        );
      }

      /*
       * Save tokens only after successful OTP verification.
       * Use the expiry returned by the backend when available.
       */
      setTokens(
        accessToken,
        refreshToken,
        response.expires_in ?? 3600,
      );

      // Arm the inactivity guard now that the user has a session.
      idleTracker.start();

      clearVerificationSession();

      /*
       * Registration continues through onboarding.
       * Existing users who log in go to the application, returning to the
       * original URL (from ?redirectTo=) when one was captured.
       */
      if (purpose === "REGISTRATION") {
        router.replace("/onboarding/stage");
      } else {
        let redirectTo = "/app";
        try {
          const stored = window.localStorage.getItem("mamasure_redirect_to");
          if (stored) {
            redirectTo = stored;
            window.localStorage.removeItem("mamasure_redirect_to");
          }
        } catch {}
        router.replace(redirectTo);
      }
    } catch (err: unknown) {
      const message = copyForError(err).message;

      if (isOtpRejection(err)) {
        setAttemptsLeft((previous) => {
          const next = Math.max(0, previous - 1);

          if (next === 0) {
            setLockedUntil(
              Date.now() + LOCKOUT_DURATION * 1000,
            );
          }

          return next;
        });
      }

      setCode("");
      setError(message);

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.vibrate === "function"
      ) {
        navigator.vibrate([30, 40, 30]);
      }
    } finally {
      setLoading(false);
    }
  }, [
    code,
    loading,
    phone,
    sessionValid,
    isLocked,
    seconds,
    purpose,
    router,
  ]);

  /* ------------------------------------------------------------------------ */
  /* RESET PASSWORD                                                            */
  /* ------------------------------------------------------------------------ */

  const handleResetPassword = useCallback(async () => {
    if (
      !phone ||
      !sessionValid ||
      purpose !== "PASSWORD_RESET" ||
      code.length !== 6 ||
      !passwordsMatch ||
      passwordError ||
      loading ||
      isLocked ||
      seconds <= 0
    ) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      /*
       * This endpoint validates the PASSWORD_RESET OTP and
       * updates the password in one operation.
       *
       * It does not create an authenticated session.
       */
      await authApi.resetPassword({
        phone_e164: phone,
        code,
        new_password: newPassword,
      });

      clearTokens();
      clearVerificationSession();

      router.replace("/login");
    } catch (err: unknown) {
      const message = copyForError(err).message;

      if (isOtpRejection(err)) {
        setAttemptsLeft((previous) => {
          const next = Math.max(0, previous - 1);

          if (next === 0) {
            setLockedUntil(
              Date.now() + LOCKOUT_DURATION * 1000,
            );
          }

          return next;
        });

        setCode("");
        setStep("otp");
        setNewPassword("");
        setConfirmPassword("");
      }

      setError(message);

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.vibrate === "function"
      ) {
        navigator.vibrate([30, 40, 30]);
      }
    } finally {
      setLoading(false);
    }
  }, [
    phone,
    sessionValid,
    purpose,
    code,
    passwordsMatch,
    passwordError,
    loading,
    isLocked,
    seconds,
    newPassword,
    router,
  ]);

  /* ------------------------------------------------------------------------ */
  /* WEB OTP API                                                               */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (
      !sessionReady ||
      !sessionValid ||
      !phone ||
      step !== "otp" ||
      purpose === "PASSWORD_RESET" ||
      typeof window === "undefined" ||
      !("OTPCredential" in window)
    ) {
      return;
    }

    const controller = new AbortController();

    type WebOtpCredential = Credential & {
      code?: string;
    };

    type WebOtpOptions = CredentialRequestOptions & {
      otp: {
        transport: ("sms")[];
      };
    };

    const getOTP = async () => {
      try {
        const credentials = navigator.credentials as unknown as {
          get(
            options: WebOtpOptions,
          ): Promise<WebOtpCredential | null>;
        };

        const credential = await credentials.get({
          otp: {
            transport: ["sms"],
          },
          signal: controller.signal,
        });

        const receivedCode = credential?.code;

        if (
          receivedCode &&
          /^\d{6}$/.test(receivedCode)
        ) {
          setCode(receivedCode);
          setError("");
        }
      } catch {
        // Manual OTP entry remains available.
      }
    };

    void getOTP();

    return () => controller.abort();
  }, [sessionReady, sessionValid, phone, step, purpose]);

  /* ------------------------------------------------------------------------ */
  /* LOADING STATE                                                             */
  /* ------------------------------------------------------------------------ */

  if (!sessionReady) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#F6EEFF]">
        <div
          role="status"
          aria-label="Loading verification"
          className="
            h-9 w-9 animate-spin rounded-full
            border-[3px] border-[#7B19E6]/20
            border-t-[#7B19E6]
            motion-reduce:animate-none
          "
        />
      </main>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* MISSING OR INVALID SESSION                                                */
  /* ------------------------------------------------------------------------ */

  if (!phone || !sessionValid) {
    return (
      <main
        className="
          flex min-h-[100dvh] items-center
          justify-center
          bg-[linear-gradient(145deg,#F6EEFF,#FFF0F7)]
          px-5 py-10
        "
      >
        <section
          className="
            w-full max-w-[440px]
            rounded-[28px] border border-white
            bg-white p-7 text-center
            shadow-[0_24px_70px_-38px_rgba(27,18,51,.35)]
            sm:p-10
          "
        >
          <div
            className="
              mx-auto flex h-14 w-14
              items-center justify-center
              rounded-2xl bg-[#FFF0F7]
              text-[#E92B86]
            "
          >
            <span aria-hidden="true">🔒</span>
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#101B4D]">
            Verification session not found
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#64748B]">
            We couldn&apos;t find the phone number or verification
            purpose for this session. Please return to sign in or
            create your account and try again.
          </p>

          <Link
            href="/login"
            className="
              mt-7 inline-flex min-h-[50px]
              w-full items-center justify-center
              rounded-full bg-[#7B19E6] px-6
              text-sm font-semibold text-white
              shadow-[0_10px_24px_-10px_rgba(123,25,230,.65)]
              transition hover:bg-[#6812C8]
              active:scale-[.98]
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#7B19E6]
            "
          >
            Back to log in
          </Link>
        </section>
      </main>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* MAIN PAGE                                                                 */
  /* ------------------------------------------------------------------------ */

  return (
    <main
      className="
        grid min-h-[100dvh] w-full grid-cols-1
        bg-white text-[#334155]
        lg:min-h-[100svh]
        lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]
        lg:grid-rows-1
        lg:items-stretch
      "
    >
      <BrandPanel />

      <section
        className="
          relative flex min-h-[100dvh] w-full min-w-0
          flex-col
          px-5 pb-[max(24px,env(safe-area-inset-bottom))]
          pt-[max(20px,env(safe-area-inset-top))]
          sm:px-8
          lg:col-start-2 lg:row-start-1
          lg:min-h-[100dvh]
          lg:items-center lg:justify-center
          lg:px-10 lg:py-12
          xl:px-16
        "
      >
        <div
          className="
            mx-auto flex w-full max-w-[480px]
            flex-1 flex-col
            lg:flex-none
          "
        >
          {/* MOBILE HEADER */}

          <header className="mb-10 flex items-center justify-between lg:hidden">
            <Logo />

            <span
              className="
                rounded-full bg-[#F6EEFF]
                px-3 py-1.5 text-[10px]
                font-bold uppercase tracking-[0.12em]
                text-[#7B19E6]
              "
            >
              Secure verification
            </span>
          </header>

          {/* HEADING */}

          <div className="mb-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E92B86]">
              {step === "otp"
                ? config.eyebrow
                : "Account recovery"}
            </p>

            <h1
              className="
                mt-2 text-[27px] font-bold
                leading-[1.18] tracking-[-0.65px]
                text-[#101B4D] sm:text-[32px]
                text-balance
              "
            >
              {step === "otp"
                ? config.title
                : "Create a new password"}
            </h1>

            <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
              {step === "otp" ? (
                <>
                  {config.subtitle}{" "}
                  <span className="font-semibold text-[#101B4D]">
                    {maskPhone(phone)}
                  </span>
                  .
                </>
              ) : (
                <>
                  Choose a strong password for{" "}
                  <span className="font-semibold text-[#101B4D]">
                    {maskPhone(phone)}
                  </span>
                  .
                </>
              )}
            </p>
          </div>

          {/* OTP FORM */}

          {step === "otp" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleVerify();
              }}
              className="flex flex-1 flex-col"
            >
              <div
                className="
                  rounded-[22px] border border-[#E9E3F1]
                  bg-white p-4
                  shadow-[0_12px_36px_-30px_rgba(27,18,51,.35)]
                  sm:p-6
                "
              >
                <div className="mb-5 flex items-center gap-3">
                  <div
                    className="
                      flex h-10 w-10 items-center
                      justify-center rounded-xl
                      bg-[#F6EEFF] text-[#7B19E6]
                    "
                  >
                    <span aria-hidden="true">🔒</span>
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#101B4D]">
                      Enter your verification code
                    </p>

                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Enter the 6 digits sent to your phone.
                    </p>
                  </div>
                </div>

                <div className="flex justify-center py-2">
                  <OtpInput
                    value={code}
                    onChange={(value) => {
                      setCode(value.replace(/\D/g, "").slice(0, 6));

                      if (error) {
                        setError("");
                      }
                    }}
                    autoFocus
                    error={!!error}
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="
                      mt-4 rounded-[14px]
                      border border-[#F5C6DC]
                      bg-[#FFF0F7] px-3.5 py-3
                      text-[13px] leading-5 text-[#A61B55]
                    "
                  >
                    {error}
                  </div>
                )}

                {isLocked && (
                  <div
                    role="alert"
                    className="
                      mt-4 rounded-[14px]
                      border border-[#F5C6DC]
                      bg-[#FFF0F7] px-3.5 py-3
                      text-[13px] leading-5 text-[#BA1A1A]
                    "
                  >
                    Too many verification attempts. Please wait
                    before trying again.
                  </div>
                )}

                {!isLocked && attemptsLeft < MAX_ATTEMPTS && (
                  <p className="mt-3 text-center text-xs text-[#64748B]">
                    {attemptsLeft} verification{" "}
                    {attemptsLeft === 1 ? "attempt" : "attempts"}{" "}
                    remaining.
                  </p>
                )}

                <div
                  className="
                    mt-6 flex items-center justify-between
                    gap-3 rounded-[14px]
                    bg-[#F8F6FB] px-3.5 py-3
                  "
                >
                  <div>
                    <p className="text-xs font-semibold text-[#101B4D]">
                      Code validity
                    </p>

                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      Your code has a limited validity period.
                    </p>
                  </div>

                  <span className="font-mono text-[17px] font-bold tabular-nums text-[#7B19E6]">
                    {formattedTime}
                  </span>
                </div>

                {seconds === 0 && (
                  <p className="mt-3 text-xs leading-5 text-[#A61B55]">
                    This code may have expired. Return to the
                    previous step to request a new verification code.
                  </p>
                )}

                <div className="mt-6">
                  <Button
                    type="submit"
                    isLoading={loading}
                    disabled={
                      code.length !== 6 ||
                      loading ||
                      isLocked ||
                      seconds <= 0
                    }
                    className="w-full"
                  >
                    {loading
                      ? "Verifying…"
                      : config.actionVerb}
                  </Button>
                </div>
              </div>

              <p className="mt-7 text-center text-[13px] leading-6 text-[#64748B]">
                Didn&apos;t receive your code?{" "}
                <button
                  type="button"
                  onClick={() => router.back()}
                  className={cn(
                    "font-semibold text-[#7B19E6] underline underline-offset-4 hover:text-[#6812C8]",
                    focusRing,
                  )}
                >
                  Go back
                </button>
              </p>
            </form>
          ) : (
            /* PASSWORD RESET FORM */

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleResetPassword();
              }}
              className="flex flex-1 flex-col"
            >
              <div
                className="
                  space-y-5 rounded-[22px]
                  border border-[#E9E3F1]
                  bg-white p-4
                  shadow-[0_12px_36px_-30px_rgba(27,18,51,.35)]
                  sm:p-6
                "
              >
                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-2 block text-[13px] font-semibold text-[#101B4D]"
                  >
                    New password
                  </label>

                  <input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);

                      if (error) {
                        setError("");
                      }
                    }}
                    autoComplete="new-password"
                    autoFocus
                    minLength={8}
                    required
                    placeholder="Enter your new password"
                    className="
                      h-[52px] w-full rounded-[14px]
                      border border-[#DCD6E7]
                      bg-white px-4 text-[15px]
                      text-[#101B4D] outline-none
                      transition placeholder:text-[#9AA1B2]
                      hover:border-[#B9A8D1]
                      focus:border-[#7B19E6]
                      focus:ring-4 focus:ring-[#7B19E6]/10
                    "
                  />

                  <p className="mt-2 text-[11px] leading-5 text-[#64748B]">
                    At least 8 characters, including an uppercase
                    letter, a number and a special character.
                  </p>

                  {passwordError && newPassword.length > 0 && (
                    <p className="mt-2 rounded-xl bg-[#FFF0F7] px-3.5 py-3 text-xs leading-5 text-[#A61B55]">
                      {passwordError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="mb-2 block text-[13px] font-semibold text-[#101B4D]"
                  >
                    Confirm new password
                  </label>

                  <input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);

                      if (error) {
                        setError("");
                      }
                    }}
                    autoComplete="new-password"
                    required
                    placeholder="Enter your new password again"
                    className="
                      h-[52px] w-full rounded-[14px]
                      border border-[#DCD6E7]
                      bg-white px-4 text-[15px]
                      text-[#101B4D] outline-none
                      transition placeholder:text-[#9AA1B2]
                      hover:border-[#B9A8D1]
                      focus:border-[#7B19E6]
                      focus:ring-4 focus:ring-[#7B19E6]/10
                    "
                  />

                  {confirmPassword.length > 0 &&
                    !passwordsMatch && (
                      <p className="mt-2 text-xs text-[#BA1A1A]">
                        Your passwords don&apos;t match yet.
                      </p>
                    )}
                </div>

                {error && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="
                      rounded-[14px] border
                      border-[#F5C6DC] bg-[#FFF0F7]
                      px-3.5 py-3 text-[13px]
                      leading-5 text-[#A61B55]
                    "
                  >
                    {error}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                isLoading={loading}
                disabled={
                  loading ||
                  code.length !== 6 ||
                  !passwordsMatch ||
                  !!passwordError ||
                  isLocked ||
                  seconds <= 0
                }
                className="mt-6 w-full"
              >
                {loading
                  ? "Resetting password…"
                  : "Save new password"}
              </Button>

              <p className="mt-5 text-center text-[13px] text-[#64748B]">
                Remember your password?{" "}
                <Link
                  href="/login"
                  className={cn(
                    "font-semibold text-[#7B19E6] underline underline-offset-4 hover:text-[#6812C8]",
                    focusRing,
                  )}
                >
                  Log in
                </Link>
              </p>
            </form>
          )}

          {/* FOOTER */}

          <footer className="mt-auto pt-10 lg:mt-12">
            <div className="flex items-center justify-center gap-2 text-[11px] text-[#8790A3]">
              <span className="text-[#7B19E6]" aria-hidden="true">
                🔒
              </span>

              <span>
                Keep your verification code private.
              </span>
            </div>

            <p className="mt-4 text-center text-[11px] leading-5 text-[#9AA1B2]">
              By continuing, you agree to Mama Sure&apos;s{" "}
              <Link
                href="/terms"
                className="font-medium text-[#7B19E6] underline underline-offset-2"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-[#7B19E6] underline underline-offset-2"
              >
                Privacy Policy
              </Link>.
            </p>

            <p className="mt-3 text-center text-[10px] font-semibold tracking-[0.18em] text-[#B0A6BE]">
              PLAN. PREPARE. PROTECT.
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}