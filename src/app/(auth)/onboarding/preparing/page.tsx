"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PreparingWizard } from "./components/PreparingWizard";
import { TimelineSelection } from "./components/TimelineSelection";
import { ServiceMultiSelect } from "./components/ServiceMultiSelect";
import { HealthCoverSelection } from "./components/HealthCoverSelection";
import { SavingPurposeSelection } from "./components/SavingPurposeSelection";
import { HospitalSelection } from "./components/HospitalSelection";
import { StrategySelection } from "./components/StrategySelection";
import { GoalAmountSelection } from "./components/GoalAmountSelection";
import { ContributionFrequencySelection } from "./components/ContributionFrequencySelection";
import { ContributionAmountSelection } from "./components/ContributionAmountSelection";
import { TargetDateSelection } from "./components/TargetDateSelection";
import { ReviewPlan } from "./components/ReviewPlan";
import { FirstContribution } from "./components/FirstContribution";
import type {
  PreparingStep,
  TimelineOption,
  ServiceOption,
  HealthCoverOption,
  SavingPurposeOption,
  StrategyOption,
  ContributionFrequencyOption,
  TargetDateOption,
  PreparingOnboardingData,
} from "@/features/onboarding/types/preparing";
import { ROUTES } from "@/config/routes";
import { saveJourneyStage } from "@/features/onboarding/services/preparing.api";
import { saveHealthCover } from "@/features/onboarding/services/preparing.api";
import { saveSavingPurpose } from "@/features/onboarding/services/preparing.api";
import { saveHospital } from "@/features/onboarding/services/preparing.api";
import { saveStrategy } from "@/features/onboarding/services/preparing.api";
import { saveGoalAmount } from "@/features/onboarding/services/preparing.api";
import { saveContributionFrequency } from "@/features/onboarding/services/preparing.api";
import { saveContributionAmount } from "@/features/onboarding/services/preparing.api";
import { saveTargetDate } from "@/features/onboarding/services/preparing.api";
import { completePreparing } from "@/features/onboarding/services/preparing.api";

export default function PreparingOnboardingPage() {
  const router = useRouter();
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [step, setStep] = useState<PreparingStep>(1);
  const [timeline, setTimeline] = useState<TimelineOption | null>(null);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [healthCover, setHealthCover] = useState<HealthCoverOption | null>(null);
  const [savingPurpose, setSavingPurpose] = useState<SavingPurposeOption | null>(null);
  const [hospitalId, setHospitalId] = useState<string | null>(null);
  const [strategy, setStrategy] = useState<StrategyOption | null>(null);
  const [goalAmount, setGoalAmount] = useState<number | null>(null);
  const [contributionFrequency, setContributionFrequency] = useState<ContributionFrequencyOption | null>(null);
  const [contributionAmount, setContributionAmount] = useState<number | null>(null);
  const [targetDate, setTargetDate] = useState<string | null>(null);
  const [targetDateOption, setTargetDateOption] = useState<TargetDateOption | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  /** Runs an async save, with loading + error handling, then advances on success. */
  async function persist(save: () => Promise<unknown>, onSuccess: () => void) {
    setLoading(true);
    setError("");
    try {
      await save();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't save that. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    if (loading || completed) return;
    setError("");
    if (step > 1) setStep((s) => (s - 1) as PreparingStep);
    else router.push(ROUTES.onboarding.journey);
  }

  function handleTimelineContinue() {
    if (!timeline) return;
    void persist(
      async () => {
        await saveJourneyStage({ journey_stage: timeline });
      },
      () => setStep(2),
    );
  }

  function handleServiceToggle(value: ServiceOption) {
    setServices((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  function handleServicesContinue() {
    setError("");
    setStep(3);
  }

  function handleHealthCoverSelect(value: HealthCoverOption) {
    setHealthCover(value);
    setError("");
  }

  function handleHealthCoverContinue() {
    if (!healthCover) return;
    void persist(
      async () => {
        await saveHealthCover({ healthCover });
      },
      () => {
        if (healthCover === "yes") {
          setStep(4); // Saving Purpose
        } else {
          setStep(5); // Hospital Selection
        }
      },
    );
  }

  function handleSavingPurposeSelect(value: SavingPurposeOption) {
    setSavingPurpose(value);
    setError("");
  }

  function handleSavingPurposeContinue() {
    if (!savingPurpose) return;
    void persist(
      async () => {
        await saveSavingPurpose({ saving_purpose: savingPurpose });
      },
      () => setStep(5), // Hospital Selection
    );
  }

  function handleHospitalSelect(value: string | null) {
    setHospitalId(value);
    setError("");
  }

  function handleHospitalContinue() {
    void persist(
      async () => {
        await saveHospital({ hospital_id: hospitalId });
      },
      () => setStep(6), // Strategy Selection
    );
  }

  function handleHospitalSkip() {
    setHospitalId(null);
    setStep(6); // Strategy Selection
  }

  function handleStrategySelect(value: StrategyOption) {
    setStrategy(value);
    setError("");
  }

  function handleStrategyContinue() {
    if (!strategy) return;
    void persist(
      async () => {
        await saveStrategy({ strategy });
      },
      () => {
        if (strategy === "goal_based") {
          setStep(7); // Goal Amount
        } else {
          setStep(7); // Contribution Frequency (shared step number)
        }
      },
    );
  }

  // Goal Based flow
  function handleGoalAmountSelect(value: number) {
    setGoalAmount(value);
    setError("");
  }

  function handleGoalAmountContinue() {
    if (!goalAmount) return;
    void persist(
      async () => {
        await saveGoalAmount({ goal_amount: goalAmount });
      },
      () => setStep(8), // Contribution Frequency
    );
  }

  // Contribution Based flow (or shared after Goal Amount)
  function handleContributionFrequencySelect(value: ContributionFrequencyOption) {
    setContributionFrequency(value);
    setContributionAmount(null); // Reset amount when frequency changes
    setError("");
  }

  function handleContributionFrequencyContinue() {
    if (!contributionFrequency) return;
    void persist(
      async () => {
        await saveContributionFrequency({ contribution_frequency: contributionFrequency });
      },
      () => {
        if (strategy === "goal_based") {
          setStep(9); // Target Date
        } else {
          setStep(8); // Contribution Amount
        }
      },
    );
  }

  function handleContributionAmountSelect(value: number) {
    setContributionAmount(value);
    setError("");
  }

  function handleContributionAmountContinue() {
    if (!contributionAmount) return;
    void persist(
      async () => {
        await saveContributionAmount({ contribution_amount: contributionAmount });
      },
      () => setStep(9), // Target Date
    );
  }

  // Target Date (shared)
  function handleTargetDateOptionSelect(value: TargetDateOption) {
    setTargetDateOption(value);
    if (value === "decide_later") setTargetDate(null);
    setError("");
  }

  function handleTargetDateChange(date: string | null) {
    setTargetDate(date);
  }

  function handleTargetDateContinue() {
    void persist(
      async () => {
        await saveTargetDate({ 
          target_date: targetDateOption === "set_date" ? targetDate : null, 
          target_date_option: targetDateOption 
        });
      },
      () => setStep(10), // Review Plan
    );
  }

  function handleTargetDateSkip() {
    setTargetDateOption("decide_later");
    setTargetDate(null);
    setStep(10); // Review Plan
  }

  // Complete all - save data via API then go to First Contribution step (11)
  function handleComplete() {
    void persist(
      async () => {
        // Save remaining data (same as ReviewPlan's handleComplete)
        const isGoalBased = strategy === "goal_based";
        if (isGoalBased && goalAmount) {
          await saveGoalAmount({ goal_amount: goalAmount });
        }
        if (contributionFrequency) {
          await saveContributionFrequency({ contribution_frequency: contributionFrequency });
        }
        if (contributionAmount) {
          await saveContributionAmount({ contribution_amount: contributionAmount });
        }
        if (targetDateOption) {
          await saveTargetDate({ 
            target_date: targetDate, 
            target_date_option: targetDateOption 
          });
        }

        await completePreparing({
          timeline,
          services,
          healthCover,
          savingPurpose,
          hospitalId,
          strategy,
          goalAmount,
          contributionFrequency,
          contributionAmount,
          targetDate,
          targetDateOption,
          projectedMonthlyAmount: null,
          projectedTotalAmount: null,
          estimatedDurationMonths: null,
        });
      },
      () => setStep(11), // Go to First Contribution
    );
  }

  const reviewData: PreparingOnboardingData = {
    timeline,
    services,
    healthCover,
    savingPurpose,
    hospitalId,
    strategy,
    goalAmount,
    contributionFrequency,
    contributionAmount,
    targetDate,
    targetDateOption,
    projectedMonthlyAmount: null,
    projectedTotalAmount: null,
    estimatedDurationMonths: null,
  };

  return (
    <PreparingWizard currentStep={step} onBack={goBack} completed={completed}>
      {/* Step 1: Timeline */}
      {step === 1 && (
        <TimelineSelection
          selectedValue={timeline}
          onSelect={(v) => { setTimeline(v); setError(""); }}
          onContinue={handleTimelineContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 2: Services */}
      {step === 2 && (
        <ServiceMultiSelect
          selectedValues={services}
          onToggle={handleServiceToggle}
          onContinue={handleServicesContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 3: Health Cover */}
      {step === 3 && (
        <HealthCoverSelection
          selectedValue={healthCover}
          onSelect={handleHealthCoverSelect}
          onContinue={handleHealthCoverContinue}
          timeline={timeline}
          services={services}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 4: Saving Purpose (only if healthCover === "yes") */}
      {step === 4 && healthCover === "yes" && (
        <SavingPurposeSelection
          selectedValue={savingPurpose}
          onSelect={handleSavingPurposeSelect}
          onContinue={handleSavingPurposeContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 5: Hospital Selection */}
      {step === 5 && (
        <HospitalSelection
          selectedValue={hospitalId}
          onSelect={handleHospitalSelect}
          onContinue={handleHospitalContinue}
          onSkip={handleHospitalSkip}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 6: Strategy Selection */}
      {step === 6 && (
        <StrategySelection
          selectedValue={strategy}
          onSelect={handleStrategySelect}
          onContinue={handleStrategyContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 7: Goal Amount (Goal Based) OR Contribution Frequency (Contribution Based) */}
      {step === 7 && strategy === "goal_based" && (
        <GoalAmountSelection
          selectedValue={goalAmount}
          onSelect={handleGoalAmountSelect}
          onContinue={handleGoalAmountContinue}
          loading={loading}
          error={error}
        />
      )}
      {step === 7 && strategy === "contribution_based" && (
        <ContributionFrequencySelection
          selectedValue={contributionFrequency}
          onSelect={handleContributionFrequencySelect}
          onContinue={handleContributionFrequencyContinue}
          loading={loading}
          error={error}
          title="How would you want to contribute?"
          subtitle="Choose the frequency that works for you. We will calculate that for you."
        />
      )}

      {/* Step 8: Contribution Frequency (Goal Based) OR Contribution Amount (Contribution Based) */}
      {step === 8 && strategy === "goal_based" && (
        <ContributionFrequencySelection
          selectedValue={contributionFrequency}
          onSelect={handleContributionFrequencySelect}
          onContinue={handleContributionFrequencyContinue}
          loading={loading}
          error={error}
          title="How would you want to contribute?"
          subtitle="Choose the frequency that works for you. We will calculate that for you."
        />
      )}
      {step === 8 && strategy === "contribution_based" && (
        <ContributionAmountSelection
          selectedValue={contributionAmount}
          frequency={contributionFrequency}
          onSelect={handleContributionAmountSelect}
          onContinue={handleContributionAmountContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 9: Target Date (both flows) */}
      {step === 9 && (
        <TargetDateSelection
          selectedValue={targetDateOption}
          targetDate={targetDate}
          onSelect={handleTargetDateOptionSelect}
          onDateChange={handleTargetDateChange}
          onContinue={handleTargetDateContinue}
          onSkip={handleTargetDateSkip}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 10: Review Plan */}
      {step === 10 && (
        <ReviewPlan
          data={{
            timeline,
            services,
            healthCover,
            savingPurpose,
            hospitalId,
            strategy,
            goalAmount,
            contributionFrequency,
            contributionAmount,
            targetDate,
            targetDateOption,
            projectedMonthlyAmount: null,
            projectedTotalAmount: null,
            estimatedDurationMonths: null,
          }}
          onComplete={handleComplete}
          loading={loading}
        />
      )}

      {/* Step 11: First Contribution */}
      {step === 11 && (
        <FirstContribution
          data={{
            timeline,
            services,
            healthCover,
            savingPurpose,
            hospitalId,
            strategy,
            goalAmount,
            contributionFrequency,
            contributionAmount,
            targetDate,
            targetDateOption,
            projectedMonthlyAmount: null,
            projectedTotalAmount: null,
            estimatedDurationMonths: null,
          }}
          onComplete={() => {
            setCompleted(true);
            redirectTimer.current = setTimeout(() => router.push(ROUTES.dashboard), 1800);
          }}
          loading={loading}
          journeyType="preparing"
        />
      )}
    </PreparingWizard>
  );
}