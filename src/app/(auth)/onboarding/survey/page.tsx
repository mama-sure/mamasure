"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ROUTES } from "@/config/routes";

import { ArrowLeftIcon } from "@/components/icons";

const PREGNANCY_OPTIONS = [
  { value: "first", label: "First time" },
  { value: "second", label: "Second time" },
  { value: "third", label: "Third time" },
  { value: "other", label: "Other" },
] as const;

const AGE_RANGES = [
  { value: "18-25", label: "18 \u2013 25" },
  { value: "26-30", label: "26 \u2013 30" },
  { value: "31-35", label: "31 \u2013 35" },
  { value: "36+", label: "36+" },
] as const;

type PregnancyValue = (typeof PREGNANCY_OPTIONS)[number]["value"];
type AgeValue = (typeof AGE_RANGES)[number]["value"];

const TOTAL_STEPS = 3;

const QUESTIONS = [
  { title: "Which pregnancy is this?", hint: "Whether you\u2019re expecting or planning ahead." },
  { title: "Where are you based?", hint: "Your city and county help us tailor what we show you." },
  { title: "What\u2019s your age range?", hint: "Pick the one that fits you best." },
] as const;

// Three-segment progress ring (SVG viewBox 200 x 200)
const RADIUS = 86;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 24;
const DASH = CIRCUMFERENCE / 3 - GAP;
const START_DEG = -90 + (GAP / 2 / RADIUS) * (180 / Math.PI);

export default function OnboardingSurveyPage() {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const otherRef = useRef<HTMLInputElement>(null);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRender = useRef(true);

  const [step, setStep] = useState(0);
  const [pregnancy, setPregnancy] = useState<PregnancyValue | "">("");
  const [otherPregnancy, setOtherPregnancy] = useState("");
  const [location, setLocation] = useState("");
  const [ageRange, setAgeRange] = useState<AgeValue | "">("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const isOther = pregnancy === "other";

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  // Move focus to the new question after each step change (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (step === 1) locationRef.current?.focus();
    else headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (isOther) otherRef.current?.focus();
  }, [isOther]);

  function validateStep(index: number): string {
    if (index === 0) {
      if (!pregnancy) return "Please select your pregnancy number.";
      if (isOther && !otherPregnancy.trim()) return "Please specify your pregnancy number.";
    }
    if (index === 1 && !location.trim()) return "Please enter your location.";
    if (index === 2 && !ageRange) return "Please select your age range.";
    return "";
  }

  const answered = [
    Boolean(pregnancy) && (!isOther || Boolean(otherPregnancy.trim())),
    Boolean(location.trim()),
    Boolean(ageRange),
  ];

  async function save() {
    setLoading(true);
    try {
      // TODO: save to backend user profile
      // payload: { pregnancy: isOther ? otherPregnancy.trim() : pregnancy, location: location.trim(), ageRange }
      await new Promise((resolve) => setTimeout(resolve, 800)); // placeholder, remove once the API call is wired
      setSaved(true);
      redirectTimer.current = setTimeout(() => router.push(ROUTES.onboarding.journey), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const problem = validateStep(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");

    if (step < TOTAL_STEPS - 1) setStep(step + 1);
    else void save();
  }

  function goBack() {
    if (loading) return;
    setError("");
    if (step > 0) setStep(step - 1);
    else router.back();
  }

  const chips = [
    pregnancy ? (isOther ? otherPregnancy.trim() || "Other" : PREGNANCY_OPTIONS.find((o) => o.value === pregnancy)?.label) : "",
    location.trim(),
    AGE_RANGES.find((o) => o.value === ageRange)?.label ?? "",
  ].filter((c): c is string => Boolean(c));

  const question = QUESTIONS[step];
  const lastStep = step === TOTAL_STEPS - 1;

  return (
    <div className="min-h-dvh overflow-x-hidden bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <style>{`
        @keyframes ob-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes ob-pop { 0% { opacity: 0; transform: scale(.85); } 70% { transform: scale(1.04); } 100% { opacity: 1; transform: scale(1); } }
        .ob-rise { opacity: 0; animation: ob-rise .55s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0ms); }
        .ob-pop { animation: ob-pop .35s cubic-bezier(.2,.8,.3,1.2) both; }
        @media (prefers-reduced-motion: reduce) {
          .ob-rise { opacity: 1; animation: none; }
          .ob-pop { animation: none; }
        }
      `}</style>

      {/* Visual panel: top band on mobile, left half on desktop */}
      <section className="relative flex flex-col rounded-b-[36px] bg-[#F5E9FA] px-5 pb-8 pt-6 lg:min-h-dvh lg:rounded-none lg:px-12 lg:py-10">
        <header className="ob-rise flex items-center justify-between" style={{ "--d": "0ms" } as CSSProperties}>
          <button
            type="button"
            onClick={goBack}
            aria-label={step > 0 ? "Previous question" : "Go back"}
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

        <div className="flex flex-1 flex-col items-center justify-center gap-6 pt-6 lg:gap-10 lg:pt-0">
          {/* One segment per question: lights up as each is answered */}
          <div
            className="ob-rise relative aspect-square w-[min(40vw,160px)] lg:w-[min(28vw,380px)]"
            style={{ "--d": "200ms" } as CSSProperties}
            role="img"
            aria-label={`Question ${step + 1} of ${TOTAL_STEPS}`}
          >
            <div className="absolute inset-[17%] rounded-full border border-[#A816C6]/15" />
            <div className="absolute inset-[34%] rounded-full border border-[#A816C6]/20" />

            <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true">
              {[0, 1, 2].map((i) => {
                const color = saved
                  ? "#10B981"
                  : answered[i]
                    ? "#A816C6"
                    : i === step
                      ? "rgba(168,22,198,0.45)"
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
                    transform={`rotate(${START_DEG + i * 120} 100 100)`}
                    style={{ transition: "stroke 300ms ease" }}
                  />
                );
              })}
            </svg>

            <div
              className={`absolute left-1/2 top-1/2 grid size-[42%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_12px_32px_-8px_rgba(168,22,198,0.55)] transition-colors duration-300 ${
                saved ? "bg-emerald-500" : "bg-[#A816C6]"
              }`}
            >
              {saved ? (
                <svg viewBox="0 0 24 24" className="ob-pop size-[46%]" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              ) : (
                <span className="text-lg font-bold tabular-nums lg:text-3xl">
                  {step + 1}
                  <span className="text-white/70">/{TOTAL_STEPS}</span>
                </span>
              )}
            </div>
          </div>

          {/* Answers collect here as the person goes */}
          <div className="ob-rise w-full max-w-sm text-center" style={{ "--d": "350ms" } as CSSProperties} aria-live="polite">
            {chips.length === 0 ? (
              <p className="text-sm text-neutral-600 lg:text-base">Your answers will appear here.</p>
            ) : (
              <ul className="flex flex-wrap justify-center gap-2">
                {chips.map((chip) => (
                  <li
                    key={chip}
                    className="ob-pop rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-[#1B1F4B] shadow-[0_10px_26px_-12px_rgba(168,22,198,0.5)] lg:px-4 lg:py-2"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 hidden text-lg leading-8 text-neutral-700 lg:block">
              Help us personalise your experience. This takes less than a minute.
            </p>
          </div>
        </div>
      </section>

      {/* Question panel */}
      <main className="flex items-center justify-center px-5 pb-12 pt-10 lg:min-h-dvh lg:px-16 lg:py-12">
        <div className="w-full max-w-[400px]">
          <form onSubmit={handleSubmit} noValidate>
            <div key={step} className="ob-rise" style={{ "--d": "0ms" } as CSSProperties}>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#A816C6]">
                Tell us about you &middot; {step + 1} of {TOTAL_STEPS}
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-3 text-[30px] font-bold leading-[1.08] tracking-tight text-[#1B1F4B] outline-none lg:text-[40px]"
              >
                {question.title}
              </h1>
              <p className="mt-3 max-w-[36ch] text-base leading-relaxed text-neutral-700">{question.hint}</p>

              <div className="mt-8">
                {step === 0 && (
                  <fieldset>
                    <legend className="sr-only">Pregnancy number</legend>
                    <div className="space-y-3">
                      {PREGNANCY_OPTIONS.map((opt) => (
                        <ChoiceRow
                          key={opt.value}
                          name="pregnancy"
                          label={opt.label}
                          checked={pregnancy === opt.value}
                          onSelect={() => {
                            setPregnancy(opt.value);
                            setError("");
                          }}
                        />
                      ))}
                      {isOther && (
                        <input
                          ref={otherRef}
                          type="text"
                          autoComplete="off"
                          aria-label="Please specify your pregnancy number"
                          placeholder="e.g. Fourth time"
                          value={otherPregnancy}
                          onChange={(e) => {
                            setOtherPregnancy(e.target.value);
                            setError("");
                          }}
                          className="ob-rise block h-14 w-full rounded-full border border-neutral-400 bg-white px-5 text-base text-black outline-none transition placeholder:text-neutral-400 focus:border-[#A816C6] focus:ring-4 focus:ring-[#A816C6]/20"
                        />
                      )}
                    </div>
                  </fieldset>
                )}

                {step === 1 && (
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center text-neutral-500">
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
                        <circle cx="12" cy="10" r="2.4" />
                      </svg>
                    </span>
                    <input
                      ref={locationRef}
                      id="location"
                      name="location"
                      type="text"
                      autoComplete="address-level2"
                      aria-label="Location"
                      aria-invalid={Boolean(error)}
                      placeholder="City, County"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        setError("");
                      }}
                      className={`block h-14 w-full rounded-full border bg-white pl-12 pr-5 text-base text-black outline-none transition placeholder:text-neutral-400 focus:border-[#A816C6] focus:ring-4 focus:ring-[#A816C6]/20 ${
                        error ? "border-red-500" : "border-neutral-400"
                      }`}
                    />
                  </div>
                )}

                {step === 2 && (
                  <fieldset>
                    <legend className="sr-only">Age range</legend>
                    <div className="grid grid-cols-2 gap-3">
                      {AGE_RANGES.map((opt) => (
                        <ChoiceRow
                          key={opt.value}
                          name="ageRange"
                          label={opt.label}
                          centered
                          checked={ageRange === opt.value}
                          onSelect={() => {
                            setAgeRange(opt.value);
                            setError("");
                          }}
                        />
                      ))}
                    </div>
                  </fieldset>
                )}

                {error && (
                  <p role="alert" className="mt-3 px-1 text-sm text-red-600">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={goBack}
                  disabled={loading}
                  className="h-14 shrink-0 rounded-full border border-neutral-300 bg-white px-6 text-base font-semibold text-[#1B1F4B] transition hover:border-[#A816C6] hover:text-[#A816C6] focus:outline-none focus:ring-4 focus:ring-[#A816C6]/20 disabled:opacity-60"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[#A816C6] px-4 text-base font-semibold text-white shadow-sm transition hover:bg-[#8F11AB] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 disabled:cursor-not-allowed disabled:opacity-80"
              >
                {loading ? (
                  saved ? (
                    "Saved"
                  ) : (
                    <>
                      <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Saving...
                    </>
                  )
                ) : lastStep ? (
                  "Continue to journey"
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-xs text-neutral-500">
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
      </main>
    </div>
  );
}

function ChoiceRow({
  name,
  label,
  checked,
  onSelect,
  centered = false,
}: {
  name: string;
  label: string;
  checked: boolean;
  onSelect: () => void;
  centered?: boolean;
}) {
  return (
    <label className="block cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span
        className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-base font-medium text-[#1B1F4B] transition peer-focus-visible:ring-4 peer-focus-visible:ring-[#A816C6]/25 ${
          centered ? "justify-center" : ""
        } ${checked ? "border-[#A816C6] bg-[#FBF5FD]" : "border-neutral-200 bg-white hover:border-[#A816C6]/50"}`}
      >
        {!centered && (
          <span
            className={`grid size-5 shrink-0 place-items-center rounded-full border-2 transition ${
              checked ? "border-[#A816C6]" : "border-neutral-300"
            }`}
            aria-hidden="true"
          >
            <span className={`size-2.5 rounded-full bg-[#A816C6] transition-transform ${checked ? "scale-100" : "scale-0"}`} />
          </span>
        )}
        {label}
      </span>
    </label>
  );
}