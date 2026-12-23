
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authApi } from "@/lib/api";
import { Button } from "@/components/ui";
import { copyForError } from "@/lib/api/errors";
import { trustCopy } from "@/content/trust";

type LoginValues = {
  phone: string;
  password: string;
};

type LoginFieldError = { message?: string };

const toLocal = (raw: string): string => {
  let digits = raw.replace(/\D/g, "");

  if (digits.startsWith("254")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return digits;
};

const validateLogin = (values: LoginValues): Partial<Record<keyof LoginValues, LoginFieldError>> => {
  const errors: Partial<Record<keyof LoginValues, LoginFieldError>> = {};
  if (!values.phone || !/^[71]\d{8}$/.test(toLocal(values.phone))) {
    errors.phone = { message: "Enter a valid Kenyan mobile number, e.g. 0712 345 678." };
  }
  if (!values.password) {
    errors.password = { message: "Enter your password." };
  }
  return errors;
};

/* -------------------------------------------------------------------------- */
/*                                  CONSTANTS                                 */
/* -------------------------------------------------------------------------- */

const LEGAL = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Contact Us", href: "/contact" },
];

const JOURNEY = [
  {
    title: "Plan",
    description: "Set your maternal health savings goal.",
  },
  {
    title: "Prepare",
    description: "Build a plan that works for you.",
  },
  {
    title: "Protect",
    description: "Keep your journey and account secure.",
  },
];

/* -------------------------------------------------------------------------- */
/*                                  LOGIN PAGE                                */
/* -------------------------------------------------------------------------- */

export default function LoginPage() {
  const router = useRouter();
  const phoneRef = useRef<HTMLInputElement>(null);

  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [values, setValues] = useState<LoginValues>({ phone: "", password: "" });
  const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof LoginValues, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationErrors = validateLogin(values);
  const isValid = Object.keys(validationErrors).length === 0;

  const setField = (field: keyof LoginValues, value: string) => {
    setServerError("");
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const setTouched = (field: keyof LoginValues) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const onChange = (field: keyof LoginValues) => (event: ChangeEvent<HTMLInputElement>) => {
    setField(field, event.target.value);
  };

  const fieldError = (field: keyof LoginValues) => {
    const err = validationErrors[field];
    if (!err) return undefined;
    return submitted || touchedFields[field] ? err.message : undefined;
  };
  const trust = trustCopy(
    process.env.NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED === "true"
  );

  /* ------------------------------------------------------------------------ */
  /*                               INITIALIZATION                             */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    router.prefetch("/verify");

    if (window.matchMedia("(min-width: 1024px)").matches) {
      phoneRef.current?.focus();
    }
  }, [router]);

  /* ------------------------------------------------------------------------ */
  /*                              BACK NAVIGATION                             */
  /* ------------------------------------------------------------------------ */

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                                FORM SUBMIT                               */
  /* ------------------------------------------------------------------------ */

  const onSubmit = async () => {
    setServerError("");
    setSubmitted(true);

    const validationErrors = validateLogin(values);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const phone_e164 = `+254${toLocal(values.phone)}`;

    setIsSubmitting(true);
    try {
      await authApi.login({
        phone_e164,
        password: values.password,
      });

      try {
        localStorage.setItem("mamasure_phone", phone_e164);
        localStorage.setItem("mamasure_purpose", "LOGIN");
        localStorage.removeItem("mamasure_login_data");

        const redirectTo = new URLSearchParams(window.location.search).get(
          "redirectTo",
        );
        if (redirectTo) {
          localStorage.setItem("mamasure_redirect_to", redirectTo);
        }
      } catch {
        // Browser storage may be unavailable.
      }

      router.push("/verify");
    } catch (error: unknown) {
      setServerError(copyForError(error).message);
      setIsSubmitting(false);

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.vibrate === "function"
      ) {
        navigator.vibrate([30, 40, 30]);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                                    UI                                    */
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
      {/* ================================================================== */}
      {/*                         LEFT BRAND PANEL                          */}
      {/* ================================================================== */}

      <aside
        className="
          relative hidden
          min-h-[100dvh] w-full
          flex-col justify-between
          overflow-hidden
          bg-[linear-gradient(145deg,#F6EEFF_0%,#FFF0F7_58%,#FCE5F2_100%)]
          px-10 py-10
          lg:col-start-1 lg:row-start-1 lg:flex
          xl:px-14 xl:py-12
        "
      >
        {/* Decorative backgrounds */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-28 top-24 h-80 w-80
            rounded-full bg-[#E92B86]/10 blur-3xl
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-32 -left-28 h-96 w-96
            rounded-full bg-[#7B19E6]/10 blur-3xl
          "
        />

        {/* Branding and introduction */}

        <div className="relative z-10">

          <Logo />

          <div className="mt-20 max-w-[440px] xl:mt-24">

            <span
              className="
                inline-flex rounded-full
                border border-[#7B19E6]/15
                bg-white/65 px-3.5 py-1.5
                text-[11px] font-bold uppercase
                tracking-[0.16em] text-[#7B19E6]
              "
            >
              Financial planning for maternal health
            </span>

            <h2
              className="
                mt-6
                text-[clamp(38px,4vw,56px)]
                font-bold leading-[1.06]
                tracking-[-1.8px] text-[#101B4D]
              "
            >
              Plan.
              <br />
              Prepare.
              <br />

              <span className="text-[#7B19E6]">
                Protect.
              </span>
            </h2>

            <p className="mt-5 max-w-[390px] text-[16px] leading-7 text-[#59627B]">
              Make a thoughtful plan for the maternal health
              costs that matter. Prepare at your own pace,
              with more confidence in every step.
            </p>

          </div>

          {/* Trust information */}

          <div
            className="
              relative mt-12 max-w-[420px]
              overflow-hidden rounded-[24px]
              border border-white/80 bg-white/65
              p-5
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
                  🔒
                </span>
              </div>

              <div>
                <p className="text-sm font-bold text-[#101B4D]">
                  {trust.title}
                </p>

                {trust.body && (
                  <p className="mt-0.5 text-xs leading-5 text-[#64748B]">
                    {trust.body}
                  </p>
                )}
              </div>

            </div>
          </div>

        </div>

        {/* Journey steps */}

        <div className="relative z-10 mt-12">

          <p
            className="
              mb-5 text-[11px] font-bold
              uppercase tracking-[0.18em]
              text-[#7B19E6]
            "
          >
            Your Mama Sure journey
          </p>

          <ol className="space-y-5">

            {JOURNEY.map((item, index) => (

              <li
                key={item.title}
                className="flex items-start gap-4"
              >

                <div className="flex flex-col items-center">

                  <span
                    className="
                      flex h-9 w-9 items-center
                      justify-center rounded-full
                      border border-[#7B19E6]/20
                      bg-white/70 text-sm
                      font-bold text-[#7B19E6]
                    "
                  >
                    {index + 1}
                  </span>

                  {index !== JOURNEY.length - 1 && (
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
          Mama Sure helps you plan and prepare for maternal
          health costs.
        </p>

      </aside>

      {/* ================================================================== */}
      {/*                          RIGHT LOGIN PANEL                         */}
      {/* ================================================================== */}

      <section
        className="
          relative flex min-h-[100dvh] w-full min-w-0
          flex-col
          px-5
          pb-[max(24px,env(safe-area-inset-bottom))]
          pt-[max(20px,env(safe-area-inset-top))]
          sm:px-8
          lg:col-start-2 lg:row-start-1
          lg:min-h-[100dvh]
          lg:items-center
          lg:justify-center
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

          {/* Header */}

          <header className="mb-8">

            <div className="flex items-center justify-between">

              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back to previous page"
                className="
                  inline-flex h-11 w-11
                  items-center justify-center
                  rounded-full border border-[#E9E3EF]
                  bg-white text-[#101B4D] shadow-sm
                  transition hover:border-[#7B19E6]/30
                  hover:bg-[#F6EEFF]
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#7B19E6]
                "
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </button>

              <div className="lg:hidden">
                <Logo compact />
              </div>

              <span
                className="
                  rounded-full bg-[#F6EEFF]
                  px-3 py-1.5 text-[10px]
                  font-bold uppercase
                  tracking-[0.12em] text-[#7B19E6]
                "
              >
                Welcome back
              </span>

            </div>

          </header>

          {/* Page heading */}

          <div className="mb-7">

            <p
              className="
                text-[11px] font-bold uppercase
                tracking-[0.16em] text-[#E92B86]
              "
            >
              Your journey continues
            </p>

            <h1
              className="
                mt-2 text-[28px] font-bold
                leading-[1.16] tracking-[-0.8px]
                text-[#101B4D] sm:text-[32px]
              "
            >
              Log in to Mama Sure
            </h1>

            <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
              Welcome back. Enter your details to continue.
            </p>

          </div>

          {/* ================================================================= */}
          {/*                              LOGIN FORM                           */}
          {/* ================================================================= */}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void onSubmit();
            }}
            onChange={() => {
              if (serverError) setServerError("");
            }}
            noValidate
            autoComplete="on"
            className="flex flex-1 flex-col"
          >

            <div className="space-y-5">

              {/* Phone number */}

              <div className="w-full">

                <label
                  htmlFor="login-phone"
                  className="mb-2 block text-[13px] font-semibold text-[#101B4D]"
                >
                  Phone number
                </label>

                <div
                  className={`
                    flex min-h-[54px] w-full
                    items-center rounded-[13px]
                    border bg-white px-3.5
                    transition-all duration-200
                    focus-within:ring-2
                    focus-within:ring-[#7B19E6]/10
                    ${
                      fieldError("phone")
                        ? "border-[#DC5555] focus-within:border-[#DC5555]"
                        : "border-[#D9C8DF] hover:border-[#B98AD8] focus-within:border-[#7B19E6]"
                    }
                  `}
                >

                  <div
                    className="
                      flex h-6 shrink-0 items-center
                      gap-1.5 border-r border-[#E5E0EB]
                      pr-3 text-[14px] font-semibold
                      text-[#64748B]
                    "
                  >
                    <span aria-hidden="true">🇰🇪</span>
                    <span>+254</span>
                  </div>

                  <input
                    id="login-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    placeholder="712 345 678"
                    aria-invalid={!!fieldError("phone")}
                    aria-describedby={
                      fieldError("phone") ? "login-phone-error" : undefined
                    }
                    value={values.phone}
                    onChange={onChange("phone")}
                    onBlur={() => setTouched("phone")}
                    ref={phoneRef}
                    className="
                      ml-3 min-w-0 flex-1
                      border-0 bg-transparent py-3
                      text-[15px] font-medium
                      tracking-wide text-[#101B4D]
                      outline-none placeholder:font-normal
                      placeholder:text-[#A3A3B3]
                      focus:ring-0
                    "
                  />

                </div>

                {fieldError("phone") && (
                  <p
                    id="login-phone-error"
                    role="alert"
                    className="mt-1.5 text-[11px] font-medium text-[#C43E4B]"
                  >
                    {fieldError("phone")}
                  </p>
                )}

              </div>

              {/* Password */}

              <div className="w-full">

                <label
                  htmlFor="login-password"
                  className="mb-2 block text-[13px] font-semibold text-[#101B4D]"
                >
                  Password
                </label>

                <div
                  className={`
                    flex min-h-[54px] w-full
                    items-center rounded-[13px]
                    border bg-white px-3.5
                    transition-all duration-200
                    focus-within:ring-2
                    focus-within:ring-[#7B19E6]/10
                    ${
                      fieldError("password")
                        ? "border-[#DC5555] focus-within:border-[#DC5555]"
                        : "border-[#D9C8DF] hover:border-[#B98AD8] focus-within:border-[#7B19E6]"
                    }
                  `}
                >

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    enterKeyHint="go"
                    placeholder="Enter your password"
                    aria-invalid={!!fieldError("password")}
                    aria-describedby={
                      fieldError("password") ? "login-password-error" : undefined
                    }
                    value={values.password}
                    onChange={onChange("password")}
                    onBlur={() => setTouched("password")}
                    className="
                      min-w-0 flex-1 border-0
                      bg-transparent py-3
                      text-[15px] font-medium
                      text-[#101B4D] outline-none
                      placeholder:font-normal
                      placeholder:text-[#A3A3B3]
                      focus:ring-0
                    "
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setShowPassword((current) => !current);
                    }}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    aria-controls="login-password"
                    className="
                      ml-2 inline-flex min-h-11 min-w-11
                      items-center justify-center
                      rounded-lg px-2 text-[13px]
                      font-semibold text-[#7B19E6]
                      outline-none transition
                      hover:bg-[#F6EEFF]
                      focus-visible:outline-2
                      focus-visible:outline-offset-2
                      focus-visible:outline-[#7B19E6]
                    "
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>

                {fieldError("password") && (
                  <p
                    id="login-password-error"
                    role="alert"
                    className="mt-1.5 text-[11px] font-medium text-[#C43E4B]"
                  >
                    {fieldError("password")}
                  </p>
                )}

              </div>

            </div>

            {/* Forgot password */}

            <div className="mt-2 flex justify-end">

              <Link
                href="/forgot-password"
                className="
                  inline-flex min-h-11
                  items-center rounded-lg px-1
                  text-[13px] font-semibold
                  text-[#7B19E6] outline-none
                  transition hover:text-[#6812C8]
                  hover:underline
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#7B19E6]
                "
              >
                Forgot password?
              </Link>

            </div>

            {/* Server error */}

            {serverError && (
              <div
                role="alert"
                aria-live="assertive"
                className="
                  mt-3 rounded-[14px]
                  border border-[#F5C6DC]
                  bg-[#FFF0F7] px-3.5 py-3
                  text-[13px] leading-5 text-[#A61B55]
                "
              >
                {serverError}
              </div>
            )}

            {/* Login button */}

            <Button
              type="submit"
              isLoading={isSubmitting}
              disabled={!isValid || isSubmitting}
              className="mt-5 w-full"
            >
              Log in
            </Button>

            {/* Registration */}

            <p className="mt-6 text-center text-[13px] text-[#64748B]">

              Don&apos;t have an account?{" "}

              <Link
                href="/register"
                className="
                  font-semibold text-[#7B19E6]
                  underline-offset-4 outline-none
                  transition hover:text-[#6812C8]
                  hover:underline
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#7B19E6]
                "
              >
                Create an account
              </Link>

            </p>

          </form>

          {/* ================================================================= */}
          {/*                                 FOOTER                            */}
          {/* ================================================================= */}

          <footer className="mt-auto pt-10 lg:mt-12">

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#8790A3]">

              <span className="text-[#7B19E6]" aria-hidden="true">
                🔒
              </span>

              <span>
                Your account security matters to us.
              </span>

            </div>

            <nav
              aria-label="Legal links"
              className="mt-4"
            >

              <ul className="flex flex-wrap items-center justify-center">

                {LEGAL.map((item) => (

                  <li key={item.href}>

                    <Link
                      href={item.href}
                      className="
                        inline-flex min-h-11
                        items-center rounded-lg px-2.5
                        text-[11px] font-medium
                        text-[#7B19E6] outline-none
                        hover:underline
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-[#7B19E6]
                      "
                    >
                      {item.label}
                    </Link>

                  </li>

                ))}

              </ul>

            </nav>

            <p className="mt-1 text-center text-[10px] text-[#9AA1B2]">
              © {new Date().getFullYear()} Mama Sure. All rights reserved.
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

/* -------------------------------------------------------------------------- */
/*                                    LOGO                                    */
/* -------------------------------------------------------------------------- */

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Mama Sure home"
      className="
        inline-flex items-center gap-2.5
        rounded-lg text-xl font-bold
        tracking-tight text-[#101B4D]
        outline-none focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#7B19E6]
      "
    >

      <Image
        src="/logo.png"
        alt=""
        width={compact ? 40 : 56}
        height={compact ? 40 : 56}
        priority
        className={
          compact
            ? "h-10 w-10 rounded-xl bg-white object-contain"
            : "h-14 w-14 rounded-2xl bg-white object-contain"
        }
      />

      <span>
        Mama<span className="text-[#E92B86]">sure</span>
      </span>

    </Link>
  );
}