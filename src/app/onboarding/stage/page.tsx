
"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { ChoiceCard } from "@/components/feature/onboarding/ChoiceCard";

const STEPS = [
  {
    id: "preparing",
    label: "Preparing for pregnancy",
    description: "I'm planning ahead and want to be ready.",
    emoji: "🌱",
  },
  {
    id: "pregnant",
    label: "I'm pregnant",
    description: "I'm expecting and want to prepare for delivery.",
    emoji: "🤰",
  },
  {
    id: "after",
    label: "After baby",
    description: "I've had my baby and want to plan for what's next.",
    emoji: "👶",
  },
] as const;

type StageId = (typeof STEPS)[number]["id"];

const NEXT_ROUTES: Record<StageId, string> = {
  preparing: "/onboarding/timeline",
  pregnant: "/onboarding/welcome",
  after: "/onboarding/goal",
};

export default function StagePage() {
  const router = useRouter();

  const { stage, set } = useOnboardingDraft();

  const handleSelect = useCallback(
    (id: string) => {
      const selectedStage = STEPS.find((step) => step.id === id);

      if (!selectedStage) return;

      set({ stage: selectedStage.id });

      router.push(NEXT_ROUTES[selectedStage.id]);
    },
    [router, set],
  );

  return (
    <OnboardingShell
      currentStep="stage"
      completedSteps={[]}
      direction="forward"
      showBack={false}
      onBack={() => router.back()}
    >
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col py-5 sm:py-8 lg:py-12">
        {/* Intro */}
        <header className="mb-8 sm:mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#7B19E6]/10 bg-[#F6EEFF] px-3.5 py-2">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#E92B86]"
            />

            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7B19E6]">
              Your Mama Sure journey
            </span>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E92B86]">
            Step 1 · Getting to know you
          </p>

          <h1 className="mt-3 max-w-xl text-balance text-[27px] font-bold leading-[1.18] tracking-[-0.8px] text-[#101B4D] sm:text-[34px] sm:leading-[1.2] lg:text-[40px]">
            Where are you on your journey?
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
            Every journey is different. Choose the stage that best describes
            where you are today, and we&apos;ll help shape a plan around your needs.
          </p>
        </header>

        {/* Choices */}
        <section aria-labelledby="stage-options-heading">
          <h2
            id="stage-options-heading"
            className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#101B4D]"
          >
            Choose your current stage
          </h2>

          <div
            className="grid grid-cols-1 gap-3 sm:gap-4"
            aria-label="Pregnancy journey stages"
          >
            {STEPS.map((step) => (
              <ChoiceCard
                key={step.id}
                id={step.id}
                emoji={step.emoji}
                label={step.label}
                description={step.description}
                checked={stage === step.id}
                onSelect={handleSelect}
                className="min-h-[88px] sm:min-h-[100px]"
              />
            ))}
          </div>
        </section>

        {/* Reassurance */}
        <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#F0E7F8] bg-gradient-to-r from-[#F6EEFF] to-[#FFF0F7] p-4 sm:mt-8 sm:p-5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-sm"
          >
            💜
          </span>

          <div>
            <p className="text-sm font-semibold text-[#101B4D]">
              Your journey, your pace.
            </p>

            <p className="mt-1 text-xs leading-5 text-[#64748B] sm:text-sm">
              Your answers help us personalize your maternal health savings
              plan. You can update your details as your circumstances change.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] leading-5 text-[#94A3B8]">
          Plan. Prepare. Protect.
        </p>
      </main>
    </OnboardingShell>
  );
}