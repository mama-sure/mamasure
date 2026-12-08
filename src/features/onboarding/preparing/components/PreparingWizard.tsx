"use client";

import { ReactNode, useRef, useEffect, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon } from "@/components/icons";
import { ProgressStepper } from "./ProgressStepper";
import type { PreparingStep } from "@/features/preparing/types/preparing";

interface PreparingWizardProps {
  children: ReactNode;
  currentStep: PreparingStep;
  onBack: () => void;
  className?: string;
}

export function PreparingWizard({
  children,
  currentStep,
  onBack,
  className,
}: PreparingWizardProps) {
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

      <header className="pw-rise sticky top-0 z-10 flex items-center justify-between gap-4 bg-white/80 backdrop-blur-sm px-5 py-4 lg:px-8" style={{ "--d": "0ms" } as CSSProperties}>
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[#111827] transition-colors hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#9333EA]/50 focus:ring-offset-2"
        >
          <ArrowLeftIcon className="size-5" />
        </button>

        <div className="flex flex-1 items-center justify-center">
          <Link href="/" className="flex items-center gap-2" aria-label="Mamasure Home">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9333EA]">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <span className="hidden font-bold text-xl text-[#111827] lg:block">Mamasure</span>
          </Link>
        </div>

        <span className="h-10 w-10 shrink-0" aria-hidden="true" />
      </header>

      <main className="flex min-h-[calc(100vh-80px)] items-start justify-center px-4 py-6 lg:py-10">
        <div
          className="w-full max-w-[700px] lg:rounded-2xl lg:bg-white lg:shadow-xl lg:p-8 lg:max-w-[650px]"
        >
          <ProgressStepper currentStep={currentStep} className="pw-rise mb-8" style={{ "--d": "100ms" } as CSSProperties} />

          <div
            ref={contentRef}
            tabIndex={-1}
            className="pw-rise"
            style={{ "--d": "200ms" } as CSSProperties}
            role="region"
            aria-label={`Step ${currentStep} of 3`}
          >
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}