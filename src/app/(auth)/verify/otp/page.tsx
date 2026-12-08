"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { ArrowLeftIcon } from "@/components/icons";
import { StepIndicator } from "@/components/auth/StepIndicator";
import { ROUTES } from "@/config/routes";

type Status = "idle" | "verifying" | "verified";

const LENGTH = 6;
const RESEND_SECONDS = 30;
const EMPTY = Array<string>(LENGTH).fill("");

// Segmented ring geometry (SVG viewBox 200 x 200)
const RADIUS = 86;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SEGMENT = CIRCUMFERENCE / LENGTH;
const GAP = 22;
const DASH = SEGMENT - GAP;
const START_DEG = -90 + (GAP / 2 / RADIUS) * (180 / Math.PI);

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "login" ? "login" : "signup";
  const isLogin = mode === "login";
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [cells, setCells] = useState<string[]>(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  const code = cells.join("");
  const filled = code.length;
  const busy = status !== "idle";

  useEffect(() => {
    inputs.current[0]?.focus();
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function verify(value: string) {
    if (status !== "idle") return;
    setStatus("verifying");
    setError("");

    try {
      // TODO: verify OTP via backend using `value`.
      // When the API is ready, have it return the user's onboarding state
      // (e.g. { hasCompletedOnboarding: boolean }) and decide the destination
      // from that, so the server decides rather than the URL.
      await new Promise((resolve) => setTimeout(resolve, 900)); // placeholder, remove once the API call is wired
      setStatus("verified");

      // Returning user  -> dashboard (plan and savings already running)
      // First-time user -> onboarding survey (create their maternal savings plan)
      const redirectTo = isLogin ? ROUTES.dashboard : ROUTES.onboarding.survey;

      redirectTimer.current = setTimeout(() => router.push(redirectTo), 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn\u2019t work. Try again.");
      setStatus("idle");
      setCells(EMPTY);
      setShakeKey((k) => k + 1);
      requestAnimationFrame(() => inputs.current[0]?.focus());
    }
  }

  function fill(start: number, raw: string) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;

    const next = [...cells];
    for (let k = 0; k < digits.length && start + k < LENGTH; k++) {
      next[start + k] = digits[k];
    }
    setCells(next);
    if (error) setError("");

    const last = Math.min(start + digits.length, LENGTH - 1);
    inputs.current[last]?.focus();

    const joined = next.join("");
    if (joined.length === LENGTH) void verify(joined);
  }

  function handleChange(i: number, e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    if (!value) {
      const next = [...cells];
      next[i] = "";
      setCells(next);
      return;
    }
    fill(i, value);
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !cells[i] && i > 0) {
      e.preventDefault();
      const next = [...cells];
      next[i - 1] = "";
      setCells(next);
      inputs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      inputs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < LENGTH - 1) {
      e.preventDefault();
      inputs.current[i + 1]?.focus();
    }
  }

  function handlePaste(i: number, e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    fill(i, e.clipboardData.getData("text"));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    if (code.length < LENGTH) {
      setError("Enter all 6 digits of your code.");
      setShakeKey((k) => k + 1);
      const firstEmpty = cells.findIndex((c) => !c);
      inputs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
      return;
    }
    void verify(code);
  }

  function handleResend() {
    if (cooldown > 0 || busy) return;
    // TODO: resend OTP via backend
    setCells(EMPTY);
    setError("");
    setCooldown(RESEND_SECONDS);
    inputs.current[0]?.focus();
  }

  const failed = Boolean(error);
  const caption =
    status === "verified"
      ? "Phone number confirmed"
      : status === "verifying"
        ? "Checking your code"
        : failed
          ? "That code didn\u2019t match"
          : filled === 0
            ? "Waiting for your code"
            : `${filled} of ${LENGTH} digits`;

  return (
    <div className="min-h-screen overflow-x-hidden bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <style>{`
        @keyframes ov-ring { 0% { transform: scale(.55); opacity: .5; } 100% { transform: scale(1); opacity: 0; } }
        @keyframes ov-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes ov-shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
        @keyframes ov-pop { 0% { transform: scale(.6); opacity: 0; } 70% { transform: scale(1.08); } 100% { transform: scale(1); opacity: 1; } }
        .ov-ring { animation: ov-ring 1.4s cubic-bezier(.2,.6,.3,1) infinite; }
        .ov-rise { opacity: 0; animation: ov-rise .6s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0ms); }
        .ov-shake { animation: ov-shake .4s ease-in-out; }
        .ov-pop { animation: ov-pop .45s cubic-bezier(.2,.8,.3,1.2) both; }
        @media (prefers-reduced-motion: reduce) {
          .ov-ring { animation: none; opacity: 0; }
          .ov-rise { opacity: 1; animation: none; }
          .ov-shake, .ov-pop { animation: none; }
        }
      `}</style>

      {/* Visual panel: top band on mobile, left half on desktop */}
      <section className="relative flex flex-col rounded-b-[36px] bg-[#F5E9FA] px-5 pb-10 pt-6 lg:min-h-screen lg:rounded-none lg:px-12 lg:py-10">
        <header className="ov-rise flex items-center justify-between" style={{ "--d": "0ms" } as CSSProperties}>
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
            className="h-auto w-[110px] lg:w-[140px]"
          />
          <span className="size-9 lg:size-11" aria-hidden="true" />
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-6 pt-8 lg:pt-0">
          {/* Six-segment ring: one segment lights up for every digit entered */}
          <div
            key={`ring-${shakeKey}`}
            className={`ov-rise relative aspect-square w-[min(62vw,260px)] lg:w-[min(32vw,420px)] ${failed ? "ov-shake" : ""}`}
            style={{ "--d": "200ms" } as CSSProperties}
          >
            {status === "verifying" &&
              [0, -0.7].map((delay) => (
                <div
                  key={delay}
                  className="ov-ring absolute inset-0 rounded-full border-2 border-[#A816C6]"
                  style={{ animationDelay: `${delay}s` }}
                />
              ))}

            <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true">
              {Array.from({ length: LENGTH }, (_, i) => {
                const lit = status === "verified" || i < filled;
                const color = failed
                  ? "#EF4444"
                  : status === "verified"
                    ? "#10B981"
                    : lit
                      ? "#A816C6"
                      : "rgba(168,22,198,0.16)";
                return (
                  <circle
                    key={i}
                    cx={100}
                    cy={100}
                    r={RADIUS}
                    fill="none"
                    stroke={color}
                    strokeWidth={9}
                    strokeLinecap="round"
                    strokeDasharray={`${DASH} ${CIRCUMFERENCE - DASH}`}
                    transform={`rotate(${START_DEG + i * 60} 100 100)`}
                    style={{ transition: "stroke 250ms ease" }}
                  />
                );
              })}
            </svg>

            <div
              className={`absolute left-1/2 top-1/2 grid size-[42%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_12px_32px_-8px_rgba(168,22,198,0.55)] transition-colors duration-300 ${
                status === "verified" ? "bg-emerald-500" : failed ? "bg-red-500" : "bg-[#A816C6]"
              }`}
            >
              {status === "verified" ? (
                <svg key="check" viewBox="0 0 24 24" className="ov-pop size-[44%]" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-[44%]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
                  <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
                </svg>
              )}
            </div>
          </div>

          <p
            className="ov-rise text-base font-semibold text-[#1B1F4B] tabular-nums lg:text-lg"
            style={{ "--d": "350ms" } as CSSProperties}
            aria-live="polite"
          >
            {caption}
          </p>
        </div>
      </section>

      {/* Form panel */}
      <main className="flex items-center justify-center px-5 pb-12 pt-10 lg:min-h-screen lg:px-16 lg:py-12">
        <div className="w-full max-w-[400px]">
          {!isLogin && (
            <div className="ov-rise" style={{ "--d": "100ms" } as CSSProperties}>
              <StepIndicator current={2} />
            </div>
          )}

          <div className={`ov-rise ${isLogin ? "" : "mt-6"}`} style={{ "--d": "200ms" } as CSSProperties}>
            <h1 className="text-[30px] font-bold leading-[1.08] tracking-tight text-[#1B1F4B] lg:text-[40px]">
              Enter your code
            </h1>
            <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-neutral-700">
              We sent a 6-digit code to your phone. Enter it to confirm your identity and access your maternal savings plan.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="ov-rise mt-8" style={{ "--d": "300ms" } as CSSProperties}>
            <div
              key={`cells-${shakeKey}`}
              role="group"
              aria-label="6-digit verification code"
              className={`flex justify-between gap-2 sm:gap-3 ${failed ? "ov-shake" : ""}`}
            >
              {cells.map((value, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  aria-label={`Digit ${i + 1} of ${LENGTH}`}
                  aria-invalid={failed}
                  placeholder={"\u2022"}
                  value={value}
                  disabled={busy}
                  onChange={(e) => handleChange(i, e)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={(e) => handlePaste(i, e)}
                  onFocus={(e) => e.target.select()}
                  className={`h-14 min-w-0 flex-1 rounded-2xl border bg-white text-center text-2xl font-semibold tabular-nums text-[#1B1F4B] caret-[#A816C6] outline-none transition placeholder:text-neutral-300 focus:border-[#A816C6] focus:ring-4 focus:ring-[#A816C6]/20 disabled:opacity-70 sm:h-16 ${
                    failed
                      ? "border-red-500"
                      : value
                        ? "border-[#A816C6] bg-[#FBF5FD]"
                        : "border-neutral-300"
                  }`}
                />
              ))}
            </div>

            {error && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#A816C6] text-base font-semibold text-white shadow-sm transition hover:bg-[#8F11AB] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 disabled:cursor-not-allowed disabled:opacity-80"
            >
              {status === "verifying" && (
                <>
                  <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Verifying...
                </>
              )}
              {status === "verified" && "Verified"}
              {status === "idle" && "Verify code"}
            </button>
          </form>

          <div className="ov-rise mt-8 space-y-3 text-center text-sm text-neutral-700" style={{ "--d": "400ms" } as CSSProperties}>
            <p>
              Didn&rsquo;t get it?{" "}
              {cooldown > 0 ? (
                <span className="tabular-nums text-neutral-500">Resend code in {cooldown}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={busy}
                  className="font-semibold text-[#A816C6] hover:underline disabled:opacity-60"
                >
                  Resend code
                </button>
              )}
            </p>
            <p>
              Wrong number?{" "}
              <Link href={`/verify/phone?mode=${mode}`} className="font-semibold text-[#A816C6] hover:underline">
                Change it
              </Link>
            </p>
            {isLogin && (
              <p>
                Need an account?{" "}
                <Link href={ROUTES.signup} className="font-semibold text-[#A816C6] hover:underline">
                  Create one
                </Link>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function VerifyOtpPage() {
  // useSearchParams needs a Suspense boundary so the page can still be prerendered.
  return (
    <Suspense fallback={null}>
      <VerifyOtpContent />
    </Suspense>
  );
}