"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, stagger } from "animejs";
import { Glyph } from "./icons";
import type { PreparingStep } from "@/features/onboarding/types/preparing";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Check if reduced motion is preferred. Hydration-safe - only runs in client. */
function isReducedMotion(): boolean {
  return typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

const JOURNEY = ["Plan", "Prepare", "Protect"] as const;
const CURRENT_JOURNEY = 1; // "Prepare"

const STEPS = [
  { label: "Your timeline", headline: "Plan ahead,", accent: "feel ready", body: "Tell us when you\u2019d like to start trying and we\u2019ll shape your savings plan around it." },
  { label: "Care you\u2019ll need", headline: "Budget for", accent: "what matters", body: "Choose the care you want to plan for. You can change this any time." },
  { label: "Health cover", headline: "Almost", accent: "there", body: "Knowing your cover helps us estimate what you\u2019ll really need to save." },
] as const;

type Props = {
  currentStep: PreparingStep;
  onBack: () => void;
  children: ReactNode;
  completed?: boolean;
};

/** Shows the logo image, or a text wordmark if the file is missing or fails to load. */
function BrandLogo({ width, height, className }: { width: number; height: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`inline-flex items-center justify-center text-xl font-extrabold tracking-tight text-[#A816C6] ${className ?? ""}`}>
        Mama<span className="text-[#E0206F]">sure</span>
      </span>
    );
  }
  return (
    <Image
      src="/images/mamasure-logo.png"
      alt="Mamasure"
      width={width}
      height={height}
      priority
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/** Decorative hero photo that quietly disappears if the file is missing. */
function HeroPhoto() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      src="/images/signup-hero.png"
      alt=""
      width={520}
      height={720}
      sizes="(min-width:1024px) 40vw, 0px"
      onError={() => setFailed(true)}
      className="absolute bottom-0 right-0 z-10 h-auto w-[52%] max-w-[330px] object-contain"
    />
  );
}

function JourneyStepper() {
  return (
    <ol className="grid grid-cols-3 gap-3 lg:gap-10" aria-label="Your Mamasure journey">
      {JOURNEY.map((label, i) => (
        <li key={label} aria-current={i === CURRENT_JOURNEY ? "step" : undefined} className="text-center">
          <span className={`block h-1 rounded-full ${i <= CURRENT_JOURNEY ? "bg-[#A816C6]" : "bg-[#E6C3EE]"}`} />
          <span className={`mt-2 block text-xs lg:text-sm ${i === CURRENT_JOURNEY ? "font-medium text-neutral-900" : "text-neutral-600"}`}>
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function PreparingWizard({ currentStep, onBack, children, completed = false }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const prev = useRef(1);
  // Clamp so an unexpected step value (0, 4, ...) can never crash the page.
  const stepIndex = Math.min(Math.max(Math.trunc(Number(currentStep) || 1) - 1, 0), STEPS.length - 1);
  const stepNumber = stepIndex + 1;
  const copy = STEPS[stepIndex];

  // Step transition: content slides in from the direction of travel, staggered.
  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const dir = stepNumber >= prev.current ? 1 : -1;
    prev.current = stepNumber;
    window.scrollTo({ top: 0 });
    const root = contentRef.current;
    if (!root || completed || isReducedMotion()) return;
    const anim = animate(root.querySelectorAll("[data-reveal]"), {
      opacity: [0, 1],
      translateX: [dir * 20, 0],
      delay: stagger(45),
      duration: 450,
      ease: "outQuad",
    });
    return () => {
      anim.revert();
    };
  }, [stepNumber, completed]);

  // Completion moment.
  useEffect(() => {
    if (!completed || !doneRef.current || isReducedMotion()) return;
    const anim = animate(doneRef.current.querySelectorAll("[data-pop]"), {
      opacity: [0, 1],
      scale: [0.7, 1],
      delay: stagger(120),
      duration: 600,
      ease: "outBack",
    });
    return () => {
      anim.revert();
    };
  }, [completed]);

  if (completed) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#F5E9FA] px-6 text-center">
        <div ref={doneRef} className="max-w-sm">
          <div data-pop className="mx-auto grid size-24 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_18px_40px_-12px_rgba(16,185,129,0.6)]">
            <Glyph name="check" strokeWidth={2.4} className="size-11" />
          </div>
          <h1 data-pop className="mt-8 text-3xl font-bold tracking-tight text-black">You&rsquo;re all set</h1>
          <p data-pop role="status" className="mt-3 text-base text-neutral-700">
            We&rsquo;re building your maternity plan. Taking you to your dashboard…
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-[#FBFAFB] lg:grid lg:grid-cols-[minmax(0,40%)_minmax(0,1fr)]">
      {/* Desktop hero (same visual language as sign-up) */}
      <aside className="relative hidden overflow-hidden bg-[#E4CBE8] lg:block">
        <div className="absolute -left-[30%] top-[38%] h-[160%] w-[170%] rounded-full bg-[#CF94E0]" />
        <div className="relative z-10 px-10 pt-10 xl:px-14">
          <BrandLogo width={230} height={110} className="mx-auto h-auto w-[210px]" />
          <h2 key={stepNumber} className="mt-8 text-5xl font-extrabold leading-[1.05] tracking-tight text-black xl:text-6xl">
            {copy.headline}
            <span className="block text-[#E0206F]">{copy.accent}</span>
          </h2>
          <p className="mt-4 max-w-[19rem] text-sm text-neutral-900">{copy.body}</p>

          <ol className="mt-8 space-y-3">
            {STEPS.map((s, i) => {
              const n = i + 1;
              const done = n < stepNumber;
              const active = n === stepNumber;
              return (
                <li key={s.label} aria-current={active ? "step" : undefined} className="flex items-center gap-3">
                  <span
                    className={`grid size-8 place-items-center rounded-full text-xs font-bold transition-colors ${
                      done ? "bg-[#A816C6] text-white" : active ? "bg-white text-[#A816C6] ring-2 ring-[#A816C6]" : "bg-white/55 text-neutral-600"
                    }`}
                  >
                    {done ? <Glyph name="check" strokeWidth={3} className="size-4" /> : n}
                  </span>
                  <span className={`text-sm ${active ? "font-semibold text-black" : "text-neutral-800"}`}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        </div>

        <HeroPhoto />
      </aside>

      {/* Form side */}
      <div className="relative">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
          <div className="absolute -bottom-44 -right-44 size-[460px] rounded-full border-[80px] border-[#E4BCEB]/70" />
        </div>

        <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(env(safe-area-inset-top),1.25rem)] lg:px-0 lg:pt-10">
          <div className="relative flex items-center lg:absolute lg:-left-20 lg:top-10">
            <button
              type="button"
              onClick={onBack}
              aria-label={stepNumber === 1 ? "Go back to the previous section" : "Go back to the previous step"}
              className="grid size-9 place-items-center rounded-md bg-[#A816C6] text-white outline-none transition-colors hover:bg-[#8F11AB] focus-visible:ring-4 focus-visible:ring-[#A816C6]/30 lg:size-11"
            >
              <Glyph name="arrowLeft" strokeWidth={2.2} className="size-5" />
            </button>
            <BrandLogo width={130} height={52} className="absolute left-1/2 h-9 w-auto -translate-x-1/2 lg:hidden" />
          </div>

          <div className="mt-5 lg:mt-0">
            <JourneyStepper />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="rounded-full bg-[#E9CDF0] px-4 py-1.5 text-xs font-medium text-neutral-900">
              Preparing for Pregnancy
            </span>
            <span className="text-xs text-neutral-600" aria-live="polite">
              Step {stepNumber} of {STEPS.length}
            </span>
          </div>
        </div>

        <main ref={contentRef} className="relative mx-auto w-full max-w-[560px] px-5 pb-40 pt-5 lg:px-0 lg:pb-16 lg:pt-6">
          {children}
        </main>
      </div>
    </div>
  );
}