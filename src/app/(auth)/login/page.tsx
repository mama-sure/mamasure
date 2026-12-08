"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { ROUTES } from "@/config/routes";

import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from "@/components/icons";

type FieldName = "email" | "password";
type Errors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Three-segment ring: Plan, Prepare, Protect (SVG viewBox 200 x 200)
const RADIUS = 86;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 24;
const DASH = CIRCUMFERENCE / 3 - GAP;
const START_DEG = -90 + (GAP / 2 / RADIUS) * (180 / Math.PI);

// Delays make the highlight travel Plan -> Prepare -> Protect on a 7.2s loop
const STEPS = [
  { label: "Plan", delay: "0s", angle: -30 },
  { label: "Prepare", delay: "-4.8s", angle: 90 },
  { label: "Protect", delay: "-2.4s", angle: 210 },
];

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [shake, setShake] = useState<FieldName | null>(null);

  function validate(): Errors {
    const found: Errors = {};
    if (!email.trim()) found.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    else if (password.length < 8) found.password = "Your password is at least 8 characters.";
    return found;
  }

  function clearFeedback(field: FieldName) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (serverError) setServerError("");
  }

  function handlePasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState("CapsLock"));
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const found = validate();
    setErrors(found);
    const first: FieldName | undefined = found.email ? "email" : found.password ? "password" : undefined;
    if (first) {
      (first === "email" ? emailRef : passwordRef).current?.focus();
      setShake(first);
      return;
    }

    setLoading(true);
    setServerError("");

    try {
      // Temporary navigation only. Connect your authentication API here.
      await new Promise((resolve) => setTimeout(resolve, 500));
      router.push(ROUTES.verifyPhone("login"));
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const inputBase =
    "block h-14 w-full min-w-0 rounded-full border bg-white pl-12 text-base text-black outline-none transition placeholder:text-neutral-400 focus:border-[#A816C6] focus:ring-4 focus:ring-[#A816C6]/20 disabled:opacity-70";

  return (
    <main className="min-h-dvh overflow-x-hidden bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <style>{`
        @keyframes lg-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes lg-seg { 0%, 30% { stroke: #A816C6; } 36%, 100% { stroke: rgba(168,22,198,.18); } }
        @keyframes lg-chip { 0%, 30% { background: #A816C6; color: #fff; transform: translate(-50%,-50%) scale(1.08); } 36%, 100% { background: #fff; color: #1B1F4B; transform: translate(-50%,-50%) scale(1); } }
        @keyframes lg-shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
        .lg-rise { opacity: 0; animation: lg-rise .6s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0ms); }
        .lg-seg { animation: lg-seg 7.2s linear infinite; animation-delay: var(--sd, 0s); }
        .lg-chip { animation: lg-chip 7.2s ease-in-out infinite; animation-delay: var(--sd, 0s); }
        .lg-shake { animation: lg-shake .4s ease-in-out; }
        @media (prefers-reduced-motion: reduce) {
          .lg-rise { opacity: 1; animation: none; }
          .lg-seg { animation: none; stroke: #A816C6; }
          .lg-chip { animation: none; }
          .lg-shake { animation: none; }
        }
      `}</style>

      {/* Visual panel: top band on mobile, left half on desktop */}
      <section className="relative flex flex-col rounded-b-[36px] bg-[#F5E9FA] px-5 pb-8 pt-6 lg:min-h-dvh lg:rounded-none lg:px-12 lg:py-10">
        <header className="lg-rise flex items-center justify-between" style={{ "--d": "0ms" } as CSSProperties}>
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="grid size-9 place-items-center rounded-md bg-[#A816C6] text-white outline-none transition-colors hover:bg-[#8F11AB] focus-visible:ring-2 focus-visible:ring-[#A816C6]/50 focus-visible:ring-offset-2 lg:size-11"
          >
            <ArrowLeftIcon className="size-5" />
          </button>
          <Link href="/" aria-label="Mamasure home" className="rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#A816C6]/20">
            <Image
              src="/images/mamasure-logo.png"
              alt="Mamasure"
              width={150}
              height={60}
              priority
              className="h-auto w-[110px] lg:w-[140px]"
            />
          </Link>
          <span className="size-9 lg:size-11" aria-hidden="true" />
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-8 pt-8 lg:pt-0">
          <div
            className="lg-rise relative aspect-square w-[min(50vw,210px)] lg:w-[min(30vw,420px)]"
            style={{ "--d": "200ms" } as CSSProperties}
          >
            <div className="absolute inset-[17%] rounded-full border border-[#A816C6]/15" />
            <div className="absolute inset-[34%] rounded-full border border-[#A816C6]/20" />

            <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true">
              {STEPS.map((step, i) => (
                <circle
                  key={step.label}
                  className="lg-seg"
                  style={{ "--sd": step.delay } as CSSProperties}
                  cx={100}
                  cy={100}
                  r={RADIUS}
                  fill="none"
                  stroke="rgba(168,22,198,0.18)"
                  strokeWidth={9}
                  strokeLinecap="round"
                  strokeDasharray={`${DASH} ${CIRCUMFERENCE - DASH}`}
                  transform={`rotate(${START_DEG + i * 120} 100 100)`}
                />
              ))}
            </svg>

            {/* Centre mark */}
            <div className="absolute left-1/2 top-1/2 grid size-[40%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#A816C6] text-white shadow-[0_12px_32px_-8px_rgba(168,22,198,0.6)]">
              <svg viewBox="0 0 24 24" className="size-[46%]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8.5" r="3.5" />
                <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
              </svg>
            </div>

            {/* Plan. Prepare. Protect. */}
            {STEPS.map((step) => {
              const rad = (step.angle * Math.PI) / 180;
              return (
                <span
                  key={step.label}
                  className="lg-chip absolute rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#1B1F4B] shadow-[0_10px_26px_-12px_rgba(168,22,198,0.5)] lg:px-4 lg:py-2 lg:text-sm"
                  style={
                    {
                      left: `${50 + 50 * Math.cos(rad)}%`,
                      top: `${50 + 50 * Math.sin(rad)}%`,
                      transform: "translate(-50%, -50%)",
                      "--sd": step.delay,
                    } as CSSProperties
                  }
                >
                  {step.label}
                </span>
              );
            })}
          </div>

          <p className="lg-rise hidden max-w-sm text-center text-lg leading-8 text-neutral-700 lg:block" style={{ "--d": "350ms" } as CSSProperties}>
            Log in to continue tracking your maternity savings and preparing for the care you deserve.
          </p>
        </div>
      </section>

      {/* Login panel */}
      <section className="flex items-center justify-center px-5 pb-12 pt-10 lg:min-h-dvh lg:px-16 lg:py-12">
        <div className="w-full max-w-[400px]">
          <div className="lg-rise" style={{ "--d": "100ms" } as CSSProperties}>
            <h1 className="text-[30px] font-bold leading-[1.08] tracking-tight text-[#1B1F4B] lg:text-[40px]">
              Welcome back
            </h1>
            <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-neutral-700">
              Log in to pick up your maternal savings journey where you left off.
            </p>
          </div>

          <form onSubmit={handleLogin} noValidate className="lg-rise mt-8 space-y-4" style={{ "--d": "250ms" } as CSSProperties}>
            {/* Email */}
            <div>
              <div
                className={`relative ${shake === "email" ? "lg-shake" : ""}`}
                onAnimationEnd={() => setShake(null)}
              >
                <span className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center text-neutral-500">
                  <MailIcon />
                </span>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-label="Email address"
                  placeholder="Email address"
                  value={email}
                  disabled={loading}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFeedback("email");
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={`${inputBase} pr-5 ${errors.email ? "border-red-500" : "border-neutral-400"}`}
                />
              </div>
              {errors.email && (
                <p id="email-error" role="alert" className="mt-2 px-4 text-sm text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div
                className={`relative ${shake === "password" ? "lg-shake" : ""}`}
                onAnimationEnd={() => setShake(null)}
              >
                <span className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center text-neutral-500">
                  <LockIcon />
                </span>
                <input
                  ref={passwordRef}
                  id="password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  aria-label="Password"
                  placeholder="Password"
                  value={password}
                  disabled={loading}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFeedback("password");
                  }}
                  onKeyDown={handlePasswordKey}
                  onKeyUp={handlePasswordKey}
                  onBlur={() => setCapsOn(false)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={`${inputBase} pr-14 ${errors.password ? "border-red-500" : "border-neutral-400"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((current) => !current)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  aria-pressed={showPw}
                  className="absolute inset-y-0 right-1 flex w-12 items-center justify-center rounded-full text-neutral-700 outline-none transition hover:text-[#A816C6] focus-visible:ring-2 focus-visible:ring-[#A816C6]"
                >
                  {showPw ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <div className="mt-2 flex items-start justify-between gap-3 px-4">
                <div className="min-h-5 text-sm">
                  {errors.password ? (
                    <p id="password-error" role="alert" className="text-red-600">
                      {errors.password}
                    </p>
                  ) : capsOn ? (
                    <p className="text-amber-700">Caps Lock is on</p>
                  ) : null}
                </div>
                <Link
                  href="/forgot-password"
                  className="shrink-0 text-sm font-semibold text-[#A816C6] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A816C6]/40"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {serverError && (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm leading-5 text-red-700">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#A816C6] text-base font-semibold text-white shadow-sm transition hover:bg-[#8F11AB] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 disabled:cursor-not-allowed disabled:opacity-80"
            >
              {loading ? (
                <>
                  <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Logging in...
                </>
              ) : (
                "Log in"
              )}
            </button>

            <p className="flex items-center justify-center gap-2 text-center text-xs text-neutral-500">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
                <path d="M11 18.5h2" />
              </svg>
              Next, we&rsquo;ll text a code to your phone to confirm it&rsquo;s you.
            </p>
          </form>

          <div className="lg-rise mt-8 space-y-3 text-center text-sm text-neutral-700" style={{ "--d": "400ms" } as CSSProperties}>
            <p>
              Don&rsquo;t have an account?{" "}
              <Link href={ROUTES.signup} className="font-semibold text-[#A816C6] hover:underline">
                Create an account
              </Link>
            </p>
            <p className="text-xs text-neutral-500">
              By continuing you agree to our{" "}
              <Link href="/terms" className="font-medium text-neutral-700 underline-offset-2 hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-medium text-neutral-700 underline-offset-2 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}