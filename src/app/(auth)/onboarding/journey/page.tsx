"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ROUTES } from "@/config/routes";

import { ArrowLeftIcon } from "@/components/icons";

type JourneyId = "preparing" | "pregnant" | "after-baby";

// Set these to the illustration files in /public. If a file is missing, a simple placeholder is drawn instead.
const JOURNEYS: {
  id: JourneyId;
  title: string;
  description: string;
  image: string;
}[] = [
  {
    id: "preparing",
    title: "Preparing for pregnancy",
    description: "I\u2019m planning ahead and want to be ready.",
    image: "/images/journey/preparing.png",
  },
  {
    id: "pregnant",
    title: "I\u2019m Pregnant",
    description: "I\u2019m currently expecting and want to prepare for delivery.",
    image: "/images/journey/pregnant.png",
  },
  {
    id: "after-baby",
    title: "After Baby",
    description: "I\u2019ve already had my baby and want to plan for what\u2019s next.",
    image: "/images/journey/after-baby.png",
  },
];

const PHASES = [
  { label: "Plan", done: true },
  { label: "Prepare", done: true },
  { label: "Protect", done: false },
] as const;

export default function OnboardingJourneyPage() {
  const router = useRouter();
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selected, setSelected] = useState<JourneyId | "">("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  async function handleContinue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    if (!selected) {
      setError("Please choose where you are on your journey.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // TODO: save the selected journey stage (`selected`) to the user profile
      await new Promise((resolve) => setTimeout(resolve, 500)); // placeholder, remove once the API call is wired
      setSaved(true);
      const nextRoute = selected === "preparing" 
        ? ROUTES.onboarding.preparing 
        : selected === "pregnant"
        ? "/onboarding/pregnant"
        : ROUTES.dashboard;
      redirectTimer.current = setTimeout(() => router.push(nextRoute), 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-white">
      <style>{`
        @keyframes jr-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes jr-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes jr-pop { 0% { transform: scale(.4); opacity: 0; } 70% { transform: scale(1.15); } 100% { transform: scale(1); opacity: 1; } }
        .jr-rise { opacity: 0; animation: jr-rise .55s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0ms); }
        .jr-fill { transform-origin: left; animation: jr-fill .7s cubic-bezier(.2,.7,.2,1) both; animation-delay: var(--d, 0ms); }
        .jr-pop { animation: jr-pop .3s cubic-bezier(.2,.8,.3,1.2) both; }
        @media (prefers-reduced-motion: reduce) {
          .jr-rise { opacity: 1; animation: none; }
          .jr-fill, .jr-pop { animation: none; }
        }
      `}</style>

      {/* Brand rings, desktop only */}
      <div className="pointer-events-none absolute -right-32 -top-32 hidden size-[420px] rounded-full border-[48px] border-[#A816C6]/[0.06] lg:block" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 hidden size-[360px] rounded-full border-[48px] border-[#A816C6]/[0.06] lg:block" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pt-6 lg:max-w-[1040px] lg:px-10 lg:pt-10">
        {/* Header */}
        <header className="jr-rise relative flex items-center justify-between" style={{ "--d": "0ms" } as CSSProperties}>
          <button
            type="button"
            onClick={() => !loading && router.back()}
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
            className="absolute left-1/2 h-auto w-[104px] -translate-x-1/2 lg:w-[140px]"
          />
          <span className="size-9 lg:size-11" aria-hidden="true" />
        </header>

        {/* Plan / Prepare / Protect */}
        <ol
          aria-label="Your progress"
          className="mx-auto mt-5 grid w-full grid-cols-3 gap-4 lg:mt-8 lg:max-w-[520px] lg:gap-6"
        >
          {PHASES.map((phase, i) => (
            <li key={phase.label} aria-current={i === 1 ? "step" : undefined}>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#E6C3EE]">
                {phase.done && (
                  <div
                    className="jr-fill h-full rounded-full bg-[#A816C6]"
                    style={{ "--d": `${250 + i * 180}ms` } as CSSProperties}
                  />
                )}
              </div>
              <p className={`mt-2 text-center text-xs lg:text-sm ${phase.done ? "font-semibold text-neutral-950" : "text-neutral-500"}`}>
                {phase.label}
              </p>
            </li>
          ))}
        </ol>

        <form onSubmit={handleContinue} noValidate className="flex flex-1 flex-col">
          {/* Heading */}
          <div className="jr-rise mt-6 lg:mt-12 lg:text-center" style={{ "--d": "200ms" } as CSSProperties}>
            <h1 className="text-[28px] font-bold leading-[1.12] tracking-tight text-neutral-950 lg:text-[44px]">
              Where are you on your journey?
            </h1>
            <p className="mt-2 text-base text-neutral-700 lg:mx-auto lg:mt-4 lg:max-w-[46ch] lg:text-lg">
              This helps us shape the right plan for you.
            </p>
          </div>

          {/* Journey cards */}
          <fieldset className="mt-6 lg:mt-12">
            <legend className="sr-only">Where are you on your journey?</legend>
            <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
              {JOURNEYS.map((journey, i) => (
                <JourneyCard
                  key={journey.id}
                  journey={journey}
                  index={i}
                  checked={selected === journey.id}
                  onSelect={() => {
                    setSelected(journey.id);
                    setError("");
                  }}
                />
              ))}
            </div>
          </fieldset>

          {/* Continue: sticky on mobile so it is always within reach */}
          <div className="sticky bottom-0 z-10 mt-auto -mx-5 bg-gradient-to-t from-white from-70% to-white/0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 lg:static lg:mx-0 lg:bg-none lg:px-0 lg:pb-14 lg:pt-10">
            {error && (
              <p role="alert" className="mb-3 text-center text-sm text-red-600">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="mx-auto flex h-14 w-full max-w-[340px] items-center justify-center gap-2 rounded-full bg-[#A816C6] text-base font-bold text-white shadow-[0_12px_28px_-12px_rgba(168,22,198,0.7)] transition hover:bg-[#8F11AB] focus:outline-none focus:ring-4 focus:ring-[#A816C6]/25 disabled:cursor-not-allowed disabled:opacity-85"
            >
              {saved ? (
                <>
                  <svg viewBox="0 0 24 24" className="jr-pop size-5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  Saved
                </>
              ) : loading ? (
                <>
                  <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Saving...
                </>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function JourneyCard({
  journey,
  index,
  checked,
  onSelect,
}: {
  journey: (typeof JOURNEYS)[number];
  index: number;
  checked: boolean;
  onSelect: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <label
      className="jr-rise group block cursor-pointer"
      style={{ "--d": `${350 + index * 120}ms` } as CSSProperties}
    >
      <input type="radio" name="journey" value={journey.id} checked={checked} onChange={onSelect} className="peer sr-only" />

      <div
        className={`relative flex items-center gap-4 rounded-2xl border-2 p-3 pr-14 transition duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-[#A816C6]/25 lg:flex-col lg:items-stretch lg:gap-5 lg:p-4 lg:pr-4 ${
          checked
            ? "border-[#A816C6] bg-[#FBF5FD] shadow-[0_18px_40px_-22px_rgba(168,22,198,0.6)] lg:-translate-y-1"
            : "border-neutral-300 bg-white hover:border-[#A816C6]/50 lg:hover:-translate-y-1 lg:hover:shadow-[0_18px_40px_-26px_rgba(168,22,198,0.45)]"
        }`}
      >
        {/* Illustration */}
        <div className="relative size-[92px] shrink-0 overflow-hidden rounded-xl border border-[#E6C3EE] bg-[#F5E9FA] lg:aspect-[5/4] lg:size-auto lg:w-full">
          {imageFailed ? (
            <PlaceholderArt id={journey.id} />
          ) : (
            <Image
              src={journey.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 320px, 92px"
              className="object-cover object-top"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>

        {/* Copy */}
        <div className="min-w-0 lg:px-1 lg:pb-2">
          <p className="text-lg font-bold leading-tight text-neutral-950 lg:text-xl">{journey.title}</p>
          <p className="mt-1 text-sm leading-snug text-neutral-700 lg:mt-2 lg:text-base lg:leading-relaxed">
            {journey.description}
          </p>
        </div>

        {/* Radio indicator */}
        <span
          aria-hidden="true"
          className={`absolute right-4 top-4 grid size-6 place-items-center rounded-full border-2 transition lg:right-6 lg:top-6 ${
            checked ? "border-[#A816C6] bg-[#A816C6]" : "border-neutral-400 bg-white"
          }`}
        >
          {checked && (
            <svg key="tick" viewBox="0 0 24 24" className="jr-pop size-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
        </span>
      </div>
    </label>
  );
}

/** Simple stand-in shown only if the illustration file for a journey is missing. */
function PlaceholderArt({ id }: { id: JourneyId }) {
  return (
    <svg viewBox="0 0 120 100" className="size-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="60" cy="34" r="15" fill="#A816C6" opacity="0.85" />
      <path d="M26 100c2-26 16-40 34-40s32 14 34 40z" fill="#A816C6" opacity="0.55" />
      {id === "pregnant" && <circle cx="66" cy="82" r="13" fill="#A816C6" opacity="0.8" />}
      {id === "after-baby" && (
        <>
          <circle cx="86" cy="66" r="8" fill="#E879A9" opacity="0.9" />
          <path d="M74 100c1-12 5-18 12-18s11 6 12 18z" fill="#E879A9" opacity="0.8" />
        </>
      )}
    </svg>
  );
}