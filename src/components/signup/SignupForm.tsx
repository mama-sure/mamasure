"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { animate, stagger } from "animejs";

import { FormField } from "@/components/ui/FormField";
import { StepIndicator } from "@/components/auth/StepIndicator";
import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "@/components/icons";

import {
  initialValues,
  normalizePhone,
  validate,
  type SignupErrors,
  type SignupValues,
} from "@/lib/signup";
import { ROUTES } from "@/config/routes";

const FIELD_ORDER: (keyof SignupValues)[] = [
  "fullName",
  "email",
  "phone",
  "password",
  "confirmPassword",
  "acceptTerms",
  "consentHealthData",
];

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SignupForm() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);

  const [values, setValues] = useState<SignupValues>(initialValues);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const canSubmit =
    values.fullName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) &&
    /^[17]\d{8}$/.test(values.phone) &&
    values.password.length >= 8 &&
    values.confirmPassword === values.password &&
    values.acceptTerms &&
    values.consentHealthData;

  // One orchestrated entrance: header first, then each block in sequence.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion()) return;
    const anim = animate(root.querySelectorAll("[data-reveal]"), {
      opacity: [0, 1],
      translateY: [14, 0],
      delay: stagger(60),
      duration: 520,
      ease: "outQuad",
    });
    return () => {
      anim.revert();
    };
  }, []);

  const set = <K extends keyof SignupValues>(
    key: K,
    value: SignupValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));

    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }

    setServerError(null);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (submitting) return;

    setServerError(null);

    const found = validate(values);
    setErrors(found);

    const firstKey = FIELD_ORDER.find((key) => found[key]);

    if (firstKey) {
      document.getElementById(firstKey)?.focus();

      if (!reducedMotion()) {
        const target = rootRef.current?.querySelector(
          `[data-field="${firstKey}"]`,
        );

        if (target) {
          animate(target, {
            translateX: [0, -8, 8, -5, 5, 0],
            duration: 360,
            ease: "outQuad",
          });
        }
      }

      return;
    }

    try {
      setSubmitting(true);

      router.push(ROUTES.verifyPhone("signup"));
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const eyeBtn = (
    shown: boolean,
    toggle: () => void,
    label: string,
  ) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={shown ? `Hide ${label}` : `Show ${label}`}
      aria-pressed={shown}
      className="flex w-14 shrink-0 items-center justify-center text-neutral-900 outline-none focus-visible:text-[#A816C6]"
    >
      {shown ? <EyeIcon /> : <EyeOffIcon />}
    </button>
  );

  const strengthLabel =
    values.password.length >= 12
      ? "Strong password"
      : values.password.length >= 8
        ? "Good password"
        : "Weak password: use at least 8 characters";

  const filledBars =
    values.password.length >= 12 &&
    /[A-Z]/.test(values.password) &&
    /[0-9]/.test(values.password)
      ? 4
      : values.password.length >= 8
        ? 2
        : 0;

  return (
    <div
      ref={rootRef}
      className="relative mx-auto w-full max-w-[440px] px-5 pb-10 pt-6 lg:max-w-[520px] lg:px-0 lg:pb-12 lg:pt-10"
    >
      {/* Back button and mobile logo */}
      <div
        data-reveal
        className="relative flex items-center opacity-0 motion-reduce:opacity-100 lg:absolute lg:-left-24 lg:top-10 xl:-left-32"
      >
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="grid size-9 place-items-center rounded-md bg-[#A816C6] text-white outline-none transition-colors hover:bg-[#8F11AB] focus-visible:ring-2 focus-visible:ring-[#A816C6]/50 focus-visible:ring-offset-2 lg:size-11"
        >
          <ArrowLeftIcon className="size-5" />
        </button>

        <Image
          src="/images/mamasure-logo.png"
          alt="Mamasure"
          width={150}
          height={60}
          priority
          className="absolute left-1/2 h-auto w-auto -translate-x-1/2 lg:hidden"
        />
      </div>

      <div
        data-reveal
        className="mt-4 opacity-0 motion-reduce:opacity-100 lg:mt-0"
      >
        <StepIndicator current={0} />
      </div>

      <div
        data-reveal
        className="mt-6 opacity-0 motion-reduce:opacity-100 lg:mt-5"
      >
        <h1 className="text-2xl font-bold tracking-tight text-black lg:text-[32px]">
          Create your account
        </h1>

        <p className="mt-1 text-base text-neutral-800 lg:text-[15px]">
          Set up your account, then we&rsquo;ll build your maternity savings
          plan.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-5 space-y-4 lg:space-y-3.5 [&_input::placeholder]:text-neutral-400"
      >
        <div data-field="fullName">
          <FormField
            id="fullName"
            name="fullName"
            label="Full name"
            placeholder="Full name"
            type="text"
            autoComplete="name"
            leading={<UserIcon />}
            value={values.fullName}
            error={errors.fullName}
            onChange={(e) => set("fullName", e.target.value)}
          />
        </div>

        <div data-field="email">
          <FormField
            id="email"
            name="email"
            label="Email"
            placeholder="Email address"
            type="email"
            autoComplete="email"
            inputMode="email"
            leading={<MailIcon />}
            value={values.email}
            error={errors.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>

        <div data-field="phone">
          <FormField
            id="phone"
            name="phone"
            label="Phone number"
            placeholder="Phone number"
            type="tel"
            autoComplete="tel-national"
            inputMode="numeric"
            leading="+254"
            value={values.phone}
            error={errors.phone}
            onChange={(e) => set("phone", normalizePhone(e.target.value))}
          />
        </div>

        <div data-field="password">
          <FormField
            id="password"
            name="password"
            label="Password"
            placeholder="Password"
            type={showPw ? "text" : "password"}
            autoComplete="new-password"
            leading={<LockIcon />}
            value={values.password}
            error={errors.password}
            onChange={(e) => set("password", e.target.value)}
            trailing={eyeBtn(
              showPw,
              () => setShowPw((current) => !current),
              "password",
            )}
          />

          {values.password.length > 0 && !errors.password && (
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <div className="flex h-2 flex-1 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-full flex-1 rounded-full ${
                        i < filledBars ? "bg-[#A816C6]" : "bg-[#E6C3EE]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-neutral-800">
                  {strengthLabel}
                </span>
              </div>
            </div>
          )}
        </div>

        <div data-field="confirmPassword">
          <FormField
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            placeholder="Confirm password"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            leading={<LockIcon />}
            value={values.confirmPassword}
            error={errors.confirmPassword}
            onChange={(e) => set("confirmPassword", e.target.value)}
            trailing={eyeBtn(
              showConfirm,
              () => setShowConfirm((current) => !current),
              "password confirmation",
            )}
          />

          {values.confirmPassword.length > 0 &&
            !errors.confirmPassword &&
            values.confirmPassword !== values.password && (
              <p className="mt-1 text-sm text-red-600">
                Passwords do not match.
              </p>
            )}
        </div>

        <div data-field="acceptTerms" className="space-y-1 pt-2">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700">
            <input
              id="acceptTerms"
              name="acceptTerms"
              type="checkbox"
              checked={values.acceptTerms}
              onChange={(e) => set("acceptTerms", e.target.checked)}
              className="mt-1 size-4 shrink-0 accent-[#A816C6]"
              aria-invalid={Boolean(errors.acceptTerms)}
            />

            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-semibold text-[#A816C6] hover:underline"
              >
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-semibold text-[#A816C6] hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {errors.acceptTerms && (
            <p className="text-sm text-red-600" role="alert">
              {errors.acceptTerms}
            </p>
          )}
        </div>

        <div data-field="consentHealthData" className="space-y-1">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700">
            <input
              id="consentHealthData"
              name="consentHealthData"
              type="checkbox"
              checked={values.consentHealthData}
              onChange={(e) => set("consentHealthData", e.target.checked)}
              className="mt-1 size-4 shrink-0 accent-[#A816C6]"
              aria-invalid={Boolean(errors.consentHealthData)}
            />

            <span>
              I consent to the processing of my maternity and health-related
              information where necessary to provide my personalised plan.
            </span>
          </label>

          {errors.consentHealthData && (
            <p className="text-sm text-red-600" role="alert">
              {errors.consentHealthData}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
          >
            {serverError}
          </div>
        )}

        <div
          data-reveal
          className="pt-2 text-center opacity-0 motion-reduce:opacity-100"
        >
          <button
            type="submit"
            disabled={submitting || !canSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#A816C6] px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#8F11AB] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#A816C6]/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>

          <p className="mt-4 text-sm text-neutral-800">
            Already have an account?{" "}
            <Link
              href={ROUTES.login}
              className="font-semibold text-[#A816C6] hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}