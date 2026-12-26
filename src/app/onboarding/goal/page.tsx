
"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { ChoiceCard } from "@/components/feature/onboarding/ChoiceCard";

const GOALS = [
  {
    id: "another-pregnancy",
    label: "Another pregnancy later",
    description: "Start saving before the next journey.",
    emoji: "🌸",
  },
  {
    id: "family-goal",
    label: "A baby and family goal",
    description: "Healthcare, emergencies and what's next.",
    emoji: "👨‍👩‍👧",
  },
] as const;

export default function GoalPage() {
  const router = useRouter();
  const { goal, set } = useOnboardingDraft();

  const handleSelect = useCallback(
    (id: string) => {
      set({ goal: id });
      router.push("/onboarding/needs");
    },
    [router, set],
  );

  return (
    <OnboardingShell
      currentStep="goal"
      completedSteps={["stage", ...(goal ? ["goal"] : [])]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/stage")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mb-8">
          <h1 className="text-balance text-[25px] font-bold leading-[1.2] tracking-[-0.6px] text-[#101B4D] sm:text-[28px]">
            What are you planning for?
          </h1>

          <p className="mt-2 text-[14px] leading-6 text-[#64748B]">
            Pick the goal that fits best right now.
          </p>
        </div>

        <div className="space-y-3">
          {GOALS.map((g) => (
            <ChoiceCard
              key={g.id}
              id={g.id}
              emoji={g.emoji}
              label={g.label}
              description={g.description}
              checked={goal === g.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </section>
    </OnboardingShell>
  );
}