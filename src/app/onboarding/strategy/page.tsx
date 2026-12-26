
"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CircleDollarSign,
  Clock3,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";

import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { useOnboardingDraft } from "@/store/onboarding";

const STRATEGY = "CONTRIBUTION_BASED" as const;

const BENEFITS = [
  {
    icon: Wallet,
    title: "Start with what you can afford",
    description:
      "Choose a contribution amount that feels comfortable for your budget.",
  },
  {
    icon: Clock3,
    title: "Choose your own frequency",
    description:
      "Decide whether daily, weekly or monthly contributions work better for you.",
  },
  {
    icon: CircleDollarSign,
    title: "See how your plan adds up",
    description:
      "Understand how your contributions build towards your target over time.",
  },
];

export default function StrategyPage() {
  const router = useRouter();
  const { set } = useOnboardingDraft();

  const [isNavigating, setIsNavigating] = useState(false);

  const handleContinue = useCallback(() => {
    if (isNavigating) return;

    // Persist the strategy in the central onboarding store.
    set({
      strategy: STRATEGY,
    });

    setIsNavigating(true);

    router.push("/onboarding/frequency");
  }, [isNavigating, router, set]);

  return (
    <OnboardingShell
      currentStep="strategy"
      completedSteps={["stage", "timeline", "needs", "cover"]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/cover")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">

          {/* Introduction */}
          <div className="mb-7 sm:mb-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEFF]">
              <Sparkles
                className="h-6 w-6 text-[#7B19E6]"
                strokeWidth={1.8}
              />
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#7B19E6]">
              Your contribution strategy
            </p>

            <h1 className="max-w-xl text-balance text-[27px] font-bold leading-[1.18] tracking-[-0.8px] text-[#101B4D] sm:text-[34px] sm:leading-[1.2] lg:text-[38px]">
              A plan that works with your budget.
            </h1>

            <p className="mt-3 max-w-xl text-[14px] leading-6 text-[#64748B] sm:text-[15px] sm:leading-7">
              Build your plan one contribution at a time. Choose an amount
              that feels manageable, then decide how often you want to
              contribute.
            </p>
          </div>

          {/* Selected strategy */}
          <div className="relative overflow-hidden rounded-[24px] border-2 border-[#7B19E6] bg-white shadow-[0_16px_45px_-30px_rgba(123,25,230,0.35)]">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#F6EEFF] blur-2xl"
            />

            <div className="relative p-5 sm:p-7">

              {/* Selection indicator */}
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F6EEFF] px-3 py-1.5 text-[11px] font-bold text-[#7B19E6]">
                  <Check className="h-3.5 w-3.5" />
                  YOUR PLAN
                </span>

                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7B19E6] text-white"
                  aria-label="Selected"
                >
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                </span>
              </div>

              {/* Strategy heading */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0F7] text-[26px] sm:h-16 sm:w-16">
                  🌱
                </div>

                <div className="min-w-0 pt-0.5">
                  <h2 className="text-[19px] font-bold tracking-[-0.3px] text-[#101B4D] sm:text-[22px]">
                    Contribution-based
                  </h2>

                  <p className="mt-1 text-[13px] leading-5 text-[#64748B] sm:text-[14px]">
                    Start with what you can comfortably afford.
                  </p>
                </div>
              </div>

              <div className="my-6 h-px bg-[#EEE8F5]" />

              <p className="text-[13px] leading-6 text-[#64748B] sm:text-[14px]">
                Rather than committing to a large amount upfront, you can
                build your plan through regular contributions that fit
                your circumstances.
              </p>

              {/* Benefits */}
              <div className="mt-6 space-y-5">
                {BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;

                  return (
                    <div
                      key={benefit.title}
                      className="flex items-start gap-3"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6EEFF]">
                        <Icon
                          className="h-[18px] w-[18px] text-[#7B19E6]"
                          strokeWidth={1.8}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-[13px] font-semibold text-[#101B4D] sm:text-[14px]">
                          {benefit.title}
                        </h3>

                        <p className="mt-1 text-[12px] leading-5 text-[#64748B] sm:text-[13px]">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Reassurance */}
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#F5DCEB] bg-[#FFF8FC] p-4 sm:p-5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F7]">
              <ShieldCheck
                className="h-[18px] w-[18px] text-[#E92B86]"
                strokeWidth={1.8}
              />
            </div>

            <div>
              <p className="text-[13px] font-semibold text-[#101B4D]">
                Your plan, your pace
              </p>

              <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                In the next step, you&apos;ll choose how frequently you
                would like to contribute. You can review your choices
                before continuing.
              </p>
            </div>
          </div>

          {/* Continue */}
          <div className="mt-auto pt-8 sm:pt-10">
            <button
              type="button"
              onClick={handleContinue}
              disabled={isNavigating}
              className="group flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#7B19E6] px-6 py-4 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(123,25,230,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6814C7] hover:shadow-[0_12px_25px_rgba(123,25,230,0.25)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isNavigating ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Please wait...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>

            <p className="mt-4 text-center text-[11px] leading-5 text-[#94A3B8]">
              Plan. Prepare. Protect.
            </p>
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}