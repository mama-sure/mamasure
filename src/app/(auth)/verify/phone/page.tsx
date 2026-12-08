"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from "react";

import { ArrowLeftIcon } from "@/components/icons";
import { StepIndicator } from "@/components/auth/StepIndicator";
import { ROUTES } from "@/config/routes";

type Status = "idle" | "sending" | "sent";

const PHONE_PATTERN = /^[17]\d{8}$/;

/** Keeps only the 9 national digits: strips spaces, a leading 0 and a pasted 254 prefix. */
function toNationalDigits(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.length > 9 && digits.startsWith("254")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 9);
}

function formatNational(digits: string) {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean).join(" ");
}

function VerifyPhoneContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "login" ? "login" : "signup";
  const isLogin = mode === "login";
  const routerPush = ROUTES.verifyOtp(mode);
  const backUrl = isLogin ? ROUTES.login : ROUTES.signup;

  const inputRef = useRef<HTMLInputElement>(null);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [digits, setDigits] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setDigits(toNationalDigits(e.target.value));
    if (error) setError("");
  }

  async function handleSendOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status !== "idle") return;

    if (!PHONE_PATTERN.test(digits)) {
      setError("Enter a valid Kenyan mobile number, like 712 345 678.");
      inputRef.current?.focus();
      return;
    }

    setError("");
    setStatus("sending");

    try {
      // TODO: send OTP to `+254${digits}` via backend
      await new Promise((resolve) => setTimeout(resolve, 900)); // placeholder, remove once the API call is wired
      setStatus("sent");
      redirectTimer.current = setTimeout(() => router.push(routerPush), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send the code. Please try again.");
      setStatus("idle");
    }
  }

  // Shows the first and last three digits as they are typed, hides the middle ones.
  const masked = Array.from({ length: 9 }, (_, i) =>
    digits[i] && !(i >= 3 && i < 6) ? digits[i] : "\u2022",
  );
  const maskedNumber = `+254 ${masked.slice(0, 3).join("")} ${masked.slice(3, 6).join("")} ${masked.slice(6).join("")}`;

  const sending = status === "sending";
  const sent = status === "sent";

  return (
    <div className="min-h-screen overflow-x-hidden bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <style>{`
        @keyframes vp-ring { 0% { transform: scale(.35); opacity: .55; } 100% { transform: scale(1); opacity: 0; } }
        @keyframes vp-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes vp-dot { 0%, 80%, 100% { opacity: .25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
        .vp-ring { animation: vp-ring 3.6s cubic-bezier(.2,.6,.3,1) infinite; }
        .vp-fast .vp-ring { animation-duration: 1.5s; }
        .vp-rise { opacity: 0; animation: vp-rise .6s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0ms); }
        .vp-dot { animation: vp-dot 1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .vp-ring { animation: none; opacity: 0; }
          .vp-rise { opacity: 1; animation: none; }
          .vp-dot { animation: none; opacity: .6; }
        }
      `}</style>

      {/* Visual panel: top band on mobile, left half on desktop */}
      <section
        className={`relative flex flex-col rounded-b-[36px] bg-[#F5E9FA] px-5 pb-10 pt-6 lg:min-h-screen lg:rounded-none lg:px-12 lg:py-10 ${
          sending ? "vp-fast" : ""
        }`}
      >
        <header className="vp-rise flex items-center justify-between" style={{ "--d": "0ms" } as CSSProperties}>
          <button
            type="button"
            onClick={() => router.push(backUrl)}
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

        <div className="flex flex-1 items-center justify-center pt-8 lg:pt-0">
          <div className="relative aspect-square w-[min(72vw,300px)] lg:w-[min(36vw,460px)]">
            {/* Static guide rings */}
            <div className="absolute inset-0 rounded-full border border-[#A816C6]/10" />
            <div className="absolute inset-[17%] rounded-full border border-[#A816C6]/15" />
            <div className="absolute inset-[34%] rounded-full border border-[#A816C6]/20" />

            {/* Pulses travelling outward from the phone */}
            {[0, -1.2, -2.4].map((delay) => (
              <div
                key={delay}
                className="vp-ring absolute inset-0 rounded-full border-2 border-[#A816C6]"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}

            {/* Centre mark */}
            <div className="absolute left-1/2 top-1/2 grid size-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#A816C6] text-white shadow-[0_12px_32px_-8px_rgba(168,22,198,0.6)] lg:size-24">
              <svg viewBox="0 0 24 24" className="size-8 lg:size-10" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z" />
                <path d="M8.5 8.5h7M8.5 11.5h4" />
              </svg>
            </div>

            {/* Message that arrives */}
            <div
              className="vp-rise absolute -right-2 top-[4%] w-[190px] rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-[0_14px_34px_-14px_rgba(168,22,198,0.45)] sm:-right-6 lg:-right-10 lg:w-[230px]"
              style={{ "--d": "250ms" } as CSSProperties}
              aria-live="polite"
            >
              <p className="text-xs font-semibold text-[#A816C6]">Mamasure</p>
              <div className="mt-1 text-sm text-neutral-800">
                {sending && (
                  <span className="flex items-center gap-1.5 py-1" aria-label="Sending code">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="vp-dot size-1.5 rounded-full bg-[#A816C6]" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                )}
                {sent && (
                  <span className="flex items-center gap-1.5 font-medium">
                    <svg viewBox="0 0 24 24" className="size-4 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    Code sent. Check your messages.
                  </span>
                )}
                {status === "idle" && <span>Your code will arrive here.</span>}
              </div>
            </div>

            {/* Number it is going to */}
            <div
              className="vp-rise absolute -left-2 bottom-[8%] rounded-2xl rounded-br-md bg-[#1B1F4B] px-4 py-3 text-white shadow-[0_14px_34px_-14px_rgba(27,31,75,0.6)] sm:-left-6 lg:-left-10"
              style={{ "--d": "450ms" } as CSSProperties}
            >
              <p className="text-xs text-white/70">Sending to</p>
              <p className="mt-0.5 font-mono text-sm tabular-nums tracking-wide lg:text-base">{maskedNumber}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Form panel */}
      <main className="flex items-center justify-center px-5 pb-12 pt-10 lg:min-h-screen lg:px-16 lg:py-12">
        <div className="w-full max-w-[400px]">
          {!isLogin && (
            <div className="vp-rise" style={{ "--d": "100ms" } as CSSProperties}>
              <StepIndicator current={1} />
            </div>
          )}

          <div className={`vp-rise ${isLogin ? "" : "mt-6"}`} style={{ "--d": "200ms" } as CSSProperties}>
            <h1 className="text-[30px] font-bold leading-[1.08] tracking-tight text-[#1B1F4B] lg:text-[40px]">
              {isLogin ? "Log in with your phone" : "Confirm your phone number"}
            </h1>
            <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-neutral-700">
              {isLogin
                ? "Enter your number and we\u2019ll text you a one-time code to log in."
                : "We\u2019ll text you a one-time code to make sure it\u2019s really you."}
            </p>
          </div>

          <form onSubmit={handleSendOtp} noValidate className="vp-rise mt-8 space-y-4" style={{ "--d": "300ms" } as CSSProperties}>
            <div>
              <div
                className={`flex h-14 overflow-hidden rounded-full border bg-white transition-shadow focus-within:ring-2 focus-within:ring-[#A816C6]/40 ${
                  error ? "border-red-500" : "border-neutral-400"
                }`}
              >
                <span className="flex w-[76px] shrink-0 items-center justify-center border-r border-neutral-300 bg-[#FBF5FD] text-sm font-semibold text-neutral-900">
                  +254
                </span>
                <input
                  ref={inputRef}
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel-national"
                  inputMode="numeric"
                  aria-label="Phone number"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "phone-error" : undefined}
                  placeholder="712 345 678"
                  value={formatNational(digits)}
                  onChange={handleChange}
                  disabled={status !== "idle"}
                  className="min-w-0 flex-1 bg-transparent px-4 text-lg tabular-nums tracking-wide text-black outline-none placeholder:text-neutral-400 disabled:opacity-70"
                />
              </div>

              {error && (
                <p id="phone-error" role="alert" className="mt-2 px-4 text-sm text-red-600">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={status !== "idle"}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#A816C6] text-base font-semibold text-white shadow-sm transition hover:bg-[#8F11AB] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 disabled:cursor-not-allowed disabled:opacity-80"
            >
              {sending && (
                <>
                  <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Sending code...
                </>
              )}
              {sent && "Code sent"}
              {status === "idle" && "Send code"}
            </button>
          </form>

          <div className="vp-rise mt-8 space-y-3 text-center text-sm text-neutral-700" style={{ "--d": "400ms" } as CSSProperties}>
            <p>
              {isLogin ? "Need an account? " : "Already have an account? "}
              <Link
                href={isLogin ? ROUTES.signup : ROUTES.login}
                className="font-semibold text-[#A816C6] hover:underline"
              >
                {isLogin ? "Create one" : "Log in"}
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
      </main>
    </div>
  );
}

export default function VerifyPhonePage() {
  // useSearchParams needs a Suspense boundary so the page can still be prerendered.
  return (
    <Suspense fallback={null}>
      <VerifyPhoneContent />
    </Suspense>
  );
}