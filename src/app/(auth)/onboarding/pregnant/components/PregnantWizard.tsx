"use client";

import { ReactNode, useRef, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon } from "@/components/icons";
import type { PregnantStep } from "@/features/onboarding/pregnant/types/pregnant";

interface PregnantWizardProps {
  children: ReactNode;
  currentStep: PregnantStep;
  onBack: () => void;
  completed?: boolean;
  className?: string;
}

export function PregnantWizard({
  children,
  currentStep,
  onBack,
  completed,
  className,
}: PregnantWizardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    contentRef.current?.focus();
  }, [currentStep]);

  return (
    <div className={`min-h-dvh bg-neutral-50 ${className ?? ""}`}>
      <style>{`
        @keyframes pw-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes pw-pop { 0% { opacity: 0; transform: scale(.95); } 70% { transform: scale(1.02); } 100% { opacity: 1; transform: scale(1); } }
        .pw-rise { opacity: 0; animation: pw-rise .45s cubic-bezier(.2,.7,.2,1) forwards; animation-delay: var(--d, 0ms); }
        .pw-pop { animation: pw-pop .3s cubic-bezier(.2,.8,.3,1.2) both; }
        @media (prefers-reduced-motion: reduce) {
          .pw-rise { opacity: 1; animation: none; }
          .pw-pop { animation: none; }
        }
      `}</style>

      {/* Header - Sticky on scroll */}
      <header className="pw-rise sticky top-0 z-10 flex items-center justify-between gap-3 bg-white/90 backdrop-blur-sm px-4 py-3 sm:px-6 sm:py-4 lg:px-8 lg:py-4" style={{ "--d": "0ms" } as CSSProperties}>
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[#111827] transition-colors hover:bg-neutral-200 active:bg-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#9333EA]/50 focus:ring-offset-2"
        >
          <ArrowLeftIcon className="size-5" />
        </button>

        <div className="flex flex-1 items-center justify-center">
          <Link href="/" className="flex items-center gap-2" aria-label="Mamasure Home">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9333EA]">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <span className="hidden font-bold text-xl text-[#111827] sm:block">Mamasure</span>
          </Link>
        </div>

        {/* Placeholder for balance */}
        <span className="h-10 w-10 shrink-0" aria-hidden="true" />
      </header>

      {/* Progress Stepper - Responsive */}
      <div className="pw-rise px-4 py-3 sm:px-6 lg:px-8" style={{ "--d": "100ms" } as CSSProperties}>
        <PregnantProgressStepper currentStep={currentStep} />
      </div>

      {/* Main Content */}
      <main className="flex min-h-[calc(100vh-140px)] items-start justify-center px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8">
        <div className="w-full max-w-[720px] lg:max-w-[680px]">
          <div
            ref={contentRef}
            tabIndex={-1}
            className="pw-rise"
            style={{ "--d": "200ms" } as CSSProperties}
            role="region"
            aria-label={`Step ${currentStep} of 12`}
          >
            {children}
          </div>
        </div>
      </main>

      {/* Completed state overlay */}
      {completed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center animate-in fade-in zoom-in-95 duration-300">
            <div className="mx-auto mb-6 w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-[#111827] mb-2">All Set!</h2>
            <p className="text-neutral-600 mb-6">Your maternity preparation plan is ready. You&apos;ll be redirected to the dashboard shortly.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PregnantProgressStepper({ 
  currentStep, 
  className,
  style,
}: {
  currentStep: PregnantStep;
  className?: string;
  style?: React.CSSProperties;
}) {
  const steps: PregnantStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const labels: Record<PregnantStep, string> = {
    1: "Info",
    2: "Stage",
    3: "Date",
    4: "Cover",
    5: "Purpose",
    6: "Hospital",
    7: "Strategy",
    8: "Amount",
    9: "Frequency",
    10: "Date",
    11: "Review",
    12: "Contribute",
  };

  // On mobile, show only current step with previous/next indicators.
  // Marked `isMobile` state to prevent hydration mismatch (React #418).
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Only access window after hydration when it's guaranteed to exist
    if (typeof window !== "undefined") {
      setIsMobile(window.innerWidth < 640);
    }
  }, []);

  if (isMobile) {
    return (
      <div className={`flex items-center justify-between gap-2 ${className ?? ""}`} style={style} aria-label="Onboarding progress">
        {currentStep > 1 && (
          <button type="button" className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200" aria-label="Previous step">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-neutral-500">Step</span>
            <span className="text-lg font-bold text-[#9333EA]">{currentStep}</span>
            <span className="text-xs font-medium text-neutral-500">/ 12</span>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <span className="text-sm font-medium text-[#111827] truncate">{labels[currentStep]}</span>
          </div>
        </div>
        {currentStep < 12 && (
          <button type="button" className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200" aria-label="Next step">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}
      </div>
    );
  }

  return (
    <nav
      className={`flex items-center gap-2 md:gap-4 ${className ?? ""}`}
      aria-label="Onboarding progress"
      style={style}
    >
      {steps.map((step, index) => {
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;
        const isLast = index === steps.length - 1;

        return (
          <div key={step} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="relative flex w-full items-center">
              <div
                className={`flex h-1.5 flex-1 transition-colors ${
                  isCompleted || isActive
                    ? "bg-[#9333EA]"
                    : "bg-neutral-200"
                }`}
              />
              {!isLast && (
                <div
                  className={`absolute left-full -translate-x-1/2 size-2.5 rounded-full border-2 transition-colors ${
                    isCompleted
                      ? "bg-[#9333EA] border-[#9333EA]"
                      : isActive
                      ? "bg-white border-[#9333EA]"
                      : "bg-white border-neutral-200"
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
            <span
              className={`text-xs font-medium transition-colors ${
                isActive
                  ? "text-[#9333EA]"
                  : isCompleted
                  ? "text-[#111827]"
                  : "text-neutral-500"
              }`}
            >
              {labels[step]}
            </span>
          </div>
        );
      })}
    </nav>
  );
}