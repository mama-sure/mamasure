
"use client";

import {
  forwardRef,
  useEffect,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { authApi } from "@/lib/api";
import { copyForError } from "@/lib/api/errors";
import { trustCopy } from "@/content/trust";

/* -------------------------------------------------------------------------- */
/*                                  TYPES                                     */
/* -------------------------------------------------------------------------- */

type Values = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
  terms: boolean;
  health: boolean;
  marketing: boolean;
};

type FieldError = { message?: string };

const validate = (values: Values): Partial<Record<keyof Values, FieldError>> => {
  const errors: Partial<Record<keyof Values, FieldError>> = {};
  if (!values.name || values.name.trim().length < 2) {
    errors.name = { message: "Enter your full name." };
  }
  if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = { message: "Enter a valid email, like you@example.com." };
  }
  if (!/^[71]\d{8}$/.test(toLocal(values.phone))) {
    errors.phone = { message: "Enter a valid Kenyan mobile number, like 0712 345 678." };
  }
  const passwordMet = RULES.filter((rule) => rule.test(values.password)).length;
  if (!values.password || passwordMet < 3) {
    errors.password = { message: "Meet all three password requirements." };
  }
  if (!values.confirm) {
    errors.confirm = { message: "Confirm your password." };
  } else if (values.confirm !== values.password) {
    errors.confirm = { message: "Passwords don't match." };
  }
  if (!values.terms) {
    errors.terms = { message: "You must accept the Terms of Service and Privacy Policy." };
  }
  if (!values.health) {
    errors.health = { message: "You must consent to health-data processing to continue." };
  }
  return errors;
};

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
/* -------------------------------------------------------------------------- */

/** Accepts 0712 345 678, +254 712 345 678 or 712345678. */
const toLocal = (raw: string) =>
  raw.replace(/\D/g, "").replace(/^254/, "").replace(/^0/, "").slice(0, 9);

const formatPhone = (raw: string) =>
  toLocal(raw).replace(/(\d{3})(?=\d)/g, "$1 ");

const RULES = [
  {
    label: "8+ characters",
    test: (password: string) => password.length >= 8,
  },
  {
    label: "A capital letter",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    label: "A number or symbol",
    test: (password: string) => /(?:\d|[^A-Za-z0-9\s])/.test(password),
  },
];

const STRENGTH = [
  { label: "", bar: "", text: "text-[#64748B]" },
  { label: "Weak", bar: "bg-[#BA1A1A]", text: "text-[#BA1A1A]" },
  { label: "Fair", bar: "bg-[#D97706]", text: "text-[#92520A]" },
  { label: "Good", bar: "bg-[#16A36A]", text: "text-[#0F7049]" },
  { label: "Strong", bar: "bg-[#0F7049]", text: "text-[#0F7049]" },
];

const STEPS = [
  ["Plan", "Create your account and savings plan."],
  ["Prepare", "Save towards delivery at your pace."],
  ["Protect", "Optional cover for after birth."],
];

const link =
  "font-semibold text-[#7B19E6] underline underline-offset-2 hover:text-[#B8186A] focus-visible:outline-2 focus-visible:outline-[#7B19E6]";

/* -------------------------------------------------------------------------- */
/*                              REGISTER PAGE                                 */
/* -------------------------------------------------------------------------- */

export default function RegisterPage() {
  const router = useRouter();

  const [showPasswords, setShowPasswords] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    terms: false,
    health: false,
    marketing: false,
  });
  const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationErrors = validate(values);
  const isValid = Object.keys(validationErrors).length === 0;

  const setField = (field: keyof Values, value: string | boolean) => {
    setServerError("");
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const setTouched = (field: keyof Values) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const password = values.password;
  const confirm = values.confirm;

  // Watch the two required consent fields independently.
  const termsAccepted = values.terms;
  const healthAccepted = values.health;

  /* Password strength */
  const met = RULES.filter((rule) => rule.test(password)).length;

  const score = !password
    ? 0
    : met < 3
      ? Math.max(1, met)
      : password.length >= 12
        ? 4
        : 3;

  const strength = STRENGTH[score] ?? STRENGTH[0]!;

  /* Password confirmation */
  const matches = confirm.length > 0 && confirm === password;

  const fieldError = (field: keyof Values) => {
    const err = validationErrors[field];
    if (!err) return undefined;
    if (field === "confirm") {
      return matches ? undefined : err.message;
    }
    return submitted || touchedFields[field] ? err.message : undefined;
  };

  const confirmError = matches
    ? undefined
    : fieldError("confirm") ||
      (confirm &&
      (touchedFields.confirm || confirm.length >= password.length)
        ? "Passwords don't match."
        : undefined);

  const onChange = (field: keyof Values) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setField(field, event.target.value);
  };

  const onToggle = (field: keyof Values) => () => {
    setField(field, !values[field]);
  };


  /*
   * The button requires:
   * 1. A valid form.
   * 2. Terms and Privacy consent.
   * 3. Health-data consent.
   * 4. No submission currently in progress.
   *
   * Marketing consent is deliberately NOT included.
   */
  const canSubmit =
    isValid &&
    termsAccepted &&
    healthAccepted &&
    !isSubmitting;

  /* Trust claims are opt-in only. */
  const trust = trustCopy(
    process.env.NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED === "true",
  );

  useEffect(() => {
    router.prefetch("/verify");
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
  /*                              FORM SUBMIT                                 */
  /* ------------------------------------------------------------------------ */

  const onSubmit = async () => {
    setServerError("");
    setSubmitted(true);

    // Extra guard: never submit without both required consents.
    if (!values.terms || !values.health) {
      setServerError(
        "Please accept the Terms and Privacy Policy and provide health-data consent to continue.",
      );
      return;
    }

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const phone_e164 = `+254${toLocal(values.phone)}`;

    setIsSubmitting(true);
    try {
      await authApi.register({
        phone_e164,
        password: values.password,
        full_name: values.name,
        email: values.email.toLowerCase(),
        consent_terms: values.terms,
        consent_health: values.health,
        consent_marketing: values.marketing,
      });
    } catch (error) {
      setServerError(copyForError(error).message);
      setIsSubmitting(false);

      if (typeof navigator !== "undefined") {
        navigator.vibrate?.([30, 40, 30]);
      }

      return;
    } finally {
      setIsSubmitting(false);
    }

    /*
     * Store only the phone number and OTP purpose.
     * Never store the user's password in localStorage.
     */
    try {
      localStorage.setItem("mamasure_phone", phone_e164);
      localStorage.setItem("mamasure_purpose", "REGISTRATION");
      localStorage.removeItem("mamasure_register_data");
    } catch {
      // Browser storage may be unavailable.
    }

    router.push("/verify");
  };

  /* Password visibility button */
  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPasswords((current) => !current)}
      aria-pressed={showPasswords}
      aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
      className="h-11 min-w-11 shrink-0 rounded-lg px-2 text-sm font-semibold text-[#7B19E6] hover:text-[#B8186A] focus-visible:outline-2 focus-visible:outline-[#7B19E6]"
    >
      {showPasswords ? "Hide" : "Show"}
    </button>
  );

  /* ------------------------------------------------------------------------ */
  /*                                  UI                                      */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="flex min-h-[100dvh] w-full flex-col bg-white text-[#334155] lg:flex-row">
      {/* ================================================================== */}
      {/*                         LEFT BRAND PANEL                          */}
      {/* ================================================================== */}

      <aside className="hidden w-full flex-col justify-between gap-8 bg-gradient-to-br from-[#F6EEFF] to-[#FFF0F7] px-8 py-10 lg:flex lg:h-[100dvh] lg:w-5/12 lg:shrink-0 lg:overflow-y-auto xl:px-14 xl:py-12">
        <Logo />

        <div className="my-auto">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-[#101B4D] xl:text-5xl">
            Plan. Prepare. Protect.
          </h2>

          <p className="mt-3 text-base text-[#475569]">
            Financial planning for maternal health.
          </p>

          <ol className="mt-10 space-y-0">
            {STEPS.map(([title, body], index) => (
              <li
                key={title}
                aria-current={index === 0 ? "step" : undefined}
                className="relative flex gap-4 pb-7 last:pb-0"
              >
                {index < 2 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[17px] top-9 w-0.5 bg-[#7B19E6]/20"
                  />
                )}

                <span
                  className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    index === 0
                      ? "bg-[#7B19E6] text-white"
                      : "bg-white text-[#7B19E6]"
                  }`}
                >
                  {index + 1}
                </span>

                <span className="pt-0.5">
                  <span className="block font-semibold text-[#101B4D]">
                    {title}
                  </span>

                  <span className="block text-sm text-[#475569]">
                    {body}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-[18px] bg-white/80 p-4 text-sm">
          <p className="font-semibold text-[#101B4D]">
            {trust.title}
          </p>

          {trust.body && (
            <p className="mt-1 text-[#475569]">
              {trust.body}
            </p>
          )}
        </div>
      </aside>

      {/* ================================================================== */}
      {/*                       RIGHT REGISTRATION PANEL                    */}
      {/* ================================================================== */}

      <section className="flex min-h-[100dvh] w-full min-w-0 flex-1 flex-col items-center px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(24px,env(safe-area-inset-top))] sm:px-10 lg:min-h-[100dvh] lg:justify-center lg:px-8 lg:py-10 xl:px-12">

        {/* Back button */}
        <div className="mb-5 w-full max-w-[520px]">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back to the previous page"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[#101B4D] transition hover:bg-[#F6EEFF] hover:text-[#7B19E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6] motion-reduce:transition-none"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>

            <span>Back</span>
          </button>
        </div>

        <div className="w-full min-w-0 max-w-[520px] rounded-[20px] bg-white p-0 sm:p-2 lg:rounded-[28px] lg:border lg:border-[#E5E7EB] lg:p-8 lg:shadow-[0_24px_60px_-40px_rgba(27,18,51,.35)] xl:p-9">

          {/* Mobile logo */}
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo />
          </div>

          {/* Heading */}
          <div>
            <h1 className="text-center text-2xl font-bold tracking-tight text-[#101B4D] lg:text-left lg:text-[28px]">
              Create your account
            </h1>

            <p className="mt-1 text-center text-sm text-[#64748B] lg:text-left">
              It takes a minute. Your details stay private.
            </p>
          </div>

          {/* Registration form */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void onSubmit();
            }}
            onChange={() => {
              if (serverError) {
                setServerError("");
              }
            }}
            noValidate
            className="mt-6 space-y-4"
          >
            {/* Full name */}
            <Input
              id="name"
              label="Full name"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              placeholder="Wanjiru Kamau"
              error={fieldError("name")}
              value={values.name}
              onChange={onChange("name")}
              onBlur={() => setTouched("name")}
            />

            {/* Email */}
            <Input
              id="email"
              label="Email address"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="you@example.com"
              error={fieldError("email")}
              value={values.email}
              onChange={onChange("email")}
              onBlur={() => setTouched("email")}
            />

            {/* Phone */}
            <Input
              id="phone"
              label="Phone number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              enterKeyHint="next"
              prefix="🇰🇪 +254"
              placeholder="712 345 678"
              error={fieldError("phone")}
              value={values.phone}
              onChange={(event) => {
                setValues({ ...values, phone: formatPhone(event.target.value) });
                setTouched("phone");
                if (serverError) setServerError("");
              }}
              onBlur={() => setTouched("phone")}
            />

            {/* Password */}
            <div>
              <Input
                id="password"
                label="Password"
                type={showPasswords ? "text" : "password"}
                suffix={passwordToggle}
                autoComplete="new-password"
                autoCapitalize="none"
                enterKeyHint="next"
                error={fieldError("password")}
                value={values.password}
                onChange={onChange("password")}
                onBlur={() => setTouched("password")}
              />

              {/* Password strength */}
              <div className="mt-2 flex items-center gap-3">
                <div
                  role="meter"
                  aria-label="Password strength"
                  aria-valuemin={0}
                  aria-valuemax={4}
                  aria-valuenow={score}
                  aria-valuetext={strength.label || "Empty"}
                  className="grid flex-1 grid-cols-4 gap-1.5"
                >
                  {[1, 2, 3, 4].map((number) => (
                    <span
                      key={number}
                      className={`h-1.5 rounded-full transition-colors motion-reduce:transition-none ${
                        number <= score
                          ? strength.bar
                          : "bg-[#E5E7EB]"
                      }`}
                    />
                  ))}
                </div>

                <span
                  className={`w-12 text-right text-xs font-semibold ${strength.text}`}
                >
                  {strength.label}
                </span>
              </div>

              {/* Password requirements */}
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {RULES.map((rule) => {
                  const valid = rule.test(password);

                  return (
                    <li
                      key={rule.label}
                      className={
                        valid
                          ? "font-semibold text-[#0F7049]"
                          : "text-[#64748B]"
                      }
                    >
                      <span aria-hidden="true">
                        {valid ? "✓" : "○"}
                      </span>{" "}
                      {rule.label}

                      <span className="sr-only">
                        {valid ? " met" : " not met"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Confirm password */}
            <Input
              id="confirm"
              label="Confirm password"
              type={showPasswords ? "text" : "password"}
              suffix={passwordToggle}
              autoComplete="new-password"
              autoCapitalize="none"
              enterKeyHint="done"
              error={confirmError}
              success={matches ? "✓ Passwords match" : undefined}
              value={values.confirm}
              onChange={onChange("confirm")}
              onBlur={() => setTouched("confirm")}
            />

            {/* ========================================================== */}
            {/*                         CONSENTS                           */}
            {/* ========================================================== */}

            <fieldset className="divide-y divide-[#F0ECF4] border-y border-[#F0ECF4]">
              <legend className="sr-only">
                Permissions and consent
              </legend>

              {/* Terms and privacy */}
              <Toggle
                id="terms"
                error={fieldError("terms")}
                checked={values.terms}
                onChange={onToggle("terms")}
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  Privacy Policy
                </Link>
                . <Tag required />
              </Toggle>

              {/* Health consent */}
              <Toggle
                id="health"
                error={fieldError("health")}
                checked={values.health}
                onChange={onToggle("health")}
              >
                I consent to Mama Sure processing my pregnancy and health
                data to build my plan. I can withdraw this anytime.{" "}
                <Tag required />
              </Toggle>

              {/* Marketing consent - optional */}
              <Toggle
                id="marketing"
                checked={values.marketing}
                onChange={onToggle("marketing")}
              >
                Send me tips, offers and promotions. <Tag />
              </Toggle>
            </fieldset>

            {/* Consent reminder */}
            {(!termsAccepted || !healthAccepted) && (
              <p className="rounded-xl bg-[#F6EEFF] px-4 py-3 text-xs leading-relaxed text-[#5B3A83]">
                To create your account, please accept the Terms of Service
                and Privacy Policy and consent to health-data processing.
                Marketing messages are optional.
              </p>
            )}

            {/* Server error */}
            {serverError && (
              <p
                role="alert"
                aria-live="assertive"
                className="rounded-[14px] border border-[#FECACA] bg-[#FFF0F7] px-4 py-3 text-sm text-[#BA1A1A]"
              >
                {serverError}
              </p>
            )}

            {/* Submit */}
            <div>
              <button
                type="submit"
                disabled={!canSubmit}
                aria-disabled={!canSubmit}
                className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#7B19E6] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(123,25,230,.8)] transition hover:bg-[#6813C7] active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6] disabled:cursor-not-allowed disabled:bg-[#C4B5D8] disabled:text-white/90 disabled:opacity-70 disabled:shadow-none disabled:active:scale-100 motion-reduce:transition-none"
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
                    />
                    Creating your account…
                  </span>
                ) : (
                  "Create account"
                )}
              </button>

              <p
                aria-live="polite"
                className="mt-2 text-center text-xs text-[#64748B]"
              >
                Required fields are marked above. You can opt out of
                marketing messages.
              </p>
            </div>
          </form>

          {/* Login link */}
          <p className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
              className={`inline-block py-3 ${link}`}
            >
              Log in
            </Link>
          </p>

          {/* Footer */}
          <footer className="border-t border-[#F1EDF4] pt-2 text-center text-xs text-[#64748B]">
            <nav
              aria-label="Legal"
              className="flex flex-wrap justify-center gap-x-5"
            >
              {[
                ["Privacy Policy", "/privacy"],
                ["Terms of Service", "/terms"],
                ["Contact Us", "/contact"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="py-3 hover:text-[#7B19E6]"
                >
                  {label}
                </Link>
              ))}
            </nav>

            <p>© {new Date().getFullYear()} Mama Sure</p>
          </footer>
        </div>
      </section>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    LOGO                                    */
/* -------------------------------------------------------------------------- */

function Logo() {
  return (
    <Link
      href="/"
      aria-label="Mama Sure home"
      className="flex items-center gap-2.5 self-start text-2xl font-bold tracking-tight text-[#101B4D]"
    >
      <Image
        src="/logo.png"
        alt=""
        width={64}
        height={64}
        priority
        className="h-16 w-16 rounded-2xl bg-white object-contain"
      />

      <span>
        Mama<span className="text-[#E92B86]">sure</span>
      </span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    TAG                                     */
/* -------------------------------------------------------------------------- */

function Tag({ required }: { required?: boolean }) {
  return (
    <span
      className={`whitespace-nowrap font-semibold ${
        required ? "text-[#B8186A]" : "text-[#64748B]"
      }`}
    >
      {required ? "Required" : "Optional"}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                               INPUT COMPONENT                              */
/* -------------------------------------------------------------------------- */

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  id: string;
  label: string;
  error?: string;
  success?: string;
  prefix?: string;
  suffix?: ReactNode;
};

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { id, label, error, success, prefix, suffix, ...props },
  ref,
) {
  const note = error || success;

  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-[#101B4D]"
      >
        {label}
      </label>

      <div
        className={`flex h-[52px] min-w-0 items-center gap-3 rounded-[14px] border-[1.5px] px-4 transition-colors focus-within:ring-4 ${
          error
            ? "border-[#BA1A1A] focus-within:ring-[#BA1A1A]/10"
            : "border-[#E5E7EB] focus-within:border-[#7B19E6] focus-within:ring-[#7B19E6]/10"
        }`}
      >
        {prefix && (
          <span className="shrink-0 border-r border-[#E5E7EB] pr-3 text-sm font-semibold text-[#64748B]">
            {prefix}
          </span>
        )}

        <input
          id={id}
          ref={ref}
          aria-invalid={!!error}
          aria-describedby={note ? `${id}-note` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-[#101B4D] outline-none placeholder:text-[#94A3B8]"
          {...props}
        />

        {suffix}
      </div>

      {note && (
        <p
          id={`${id}-note`}
          aria-live="polite"
          className={`mt-1.5 text-xs ${
            error ? "text-[#BA1A1A]" : "text-[#0F7049]"
          }`}
        >
          {note}
        </p>
      )}
    </div>
  );
});

/* -------------------------------------------------------------------------- */
/*                              TOGGLE COMPONENT                              */
/* -------------------------------------------------------------------------- */

type ToggleProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  children: ReactNode;
  error?: string;
};

const Toggle = forwardRef<HTMLInputElement, ToggleProps>(function Toggle(
  { id, children, error, ...props },
  ref,
) {
  return (
    <div className="py-3">
      <div className="flex items-start gap-3">
        <p
          id={`${id}-text`}
          className="flex-1 text-[13px] leading-relaxed"
        >
          {children}
        </p>

        <label className="flex h-11 w-12 shrink-0 cursor-pointer items-center">
          <input
            id={id}
            ref={ref}
            type="checkbox"
            role="switch"
            aria-labelledby={`${id}-text`}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            className="relative h-7 w-12 cursor-pointer appearance-none rounded-full bg-[#CBD5E1] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition-transform checked:bg-[#7B19E6] checked:after:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B19E6] motion-reduce:transition-none motion-reduce:after:transition-none"
            {...props}
          />
        </label>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-xs text-[#BA1A1A]"
        >
          {error}
        </p>
      )}
    </div>
  );
});