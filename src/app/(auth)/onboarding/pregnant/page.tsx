"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PregnantWizard } from "./components/PregnantWizard";
import { PregnantInfo } from "./components/PregnantInfo";
import { TrimesterSelection } from "./components/TrimesterSelection";
import { EDDSelection } from "./components/EDDSelection";
import { HealthCoverSelection } from "../preparing/components/HealthCoverSelection";
import { SavingPurposeSelection } from "../preparing/components/SavingPurposeSelection";
import { HospitalSelection } from "../preparing/components/HospitalSelection";
import { StrategySelection } from "../preparing/components/StrategySelection";
import { GoalAmountSelection } from "../preparing/components/GoalAmountSelection";
import { ContributionFrequencySelection } from "../preparing/components/ContributionFrequencySelection";
import { ContributionAmountSelection } from "../preparing/components/ContributionAmountSelection";
import { TargetDateSelection } from "../preparing/components/TargetDateSelection";
import { ReviewPlan } from "../preparing/components/ReviewPlan";
import { FirstContribution } from "../preparing/components/FirstContribution";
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
import { saveTrimester } from "@/features/onboarding/pregnant/services/pregnant.api";
import { saveEDD } from "@/features/onboarding/pregnant/services/pregnant.api";
import { saveHealthCover } from "@/features/onboarding/services/preparing.api";
import { saveSavingPurpose } from "@/features/onboarding/services/preparing.api";
import { saveHospital } from "@/features/onboarding/services/preparing.api";
import { saveStrategy } from "@/features/onboarding/services/preparing.api";
import { saveGoalAmount } from "@/features/onboarding/services/preparing.api";
import { saveContributionFrequency } from "@/features/onboarding/services/preparing.api";
import { saveContributionAmount } from "@/features/onboarding/services/preparing.api";
import { saveTargetDate } from "@/features/onboarding/services/preparing.api";
import { completePreparing } from "@/features/onboarding/services/preparing.api";

export default function PregnantOnboardingPage() {
  const router = useRouter();
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [step, setStep] = useState<PreparingStep>(1);
  const [trimester, setTrimester] = useState<"first" | "second" | "third" | null>(null);
  const [edd, setEdd] = useState<string | null>(null);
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

  // Step 1: Pregnant Info
  function handleInfoContinue() {
    void persist(
      async () => {
        await saveTrimester({ trimester: "first" }); // placeholder, updated in step 2
      },
      () => setStep(2),
    );
  }

  // Step 2: Trimester Selection
  function handleTrimesterSelect(value: "first" | "second" | "third") {
    setTrimester(value);
    setError("");
  }

  function handleTrimesterContinue() {
    if (!trimester) return;
    void persist(
      async () => {
        await saveTrimester({ trimester });
      },
      () => setStep(3),
    );
  }

  // Step 3: EDD Selection
  function handleEddSelect(value: string) {
    setEdd(value);
    setError("");
  }

  function handleEddContinue() {
    if (!edd) return;
    void persist(
      async () => {
        await saveEDD({ edd });
      },
      () => setStep(4),
    );
  }

  // Step 4: Health Cover (reusing Preparing component)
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
          setStep(5); // Saving Purpose
        } else {
          setStep(6); // Hospital Selection
        }
      },
    );
  }

  // Step 5: Saving Purpose (only if healthCover === "yes")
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
      () => setStep(6), // Hospital Selection
    );
  }

  // Step 6: Hospital Selection
  function handleHospitalSelect(value: string | null) {
    setHospitalId(value);
    setError("");
  }

  function handleHospitalContinue() {
    void persist(
      async () => {
        await saveHospital({ hospital_id: hospitalId });
      },
      () => setStep(7), // Strategy Selection
    );
  }

  function handleHospitalSkip() {
    setHospitalId(null);
    setStep(7); // Strategy Selection
  }

  // Step 7: Strategy Selection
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
          setStep(8); // Goal Amount
        } else {
          setStep(8); // Contribution Frequency
        }
      },
    );
  }

  // Step 8: Goal Amount (Goal Based) OR Contribution Frequency (Contribution Based)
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
      () => setStep(9), // Contribution Frequency
    );
  }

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
          setStep(10); // Target Date
        } else {
          setStep(9); // Contribution Amount
        }
      },
    );
  }

  // Step 9: Contribution Amount (Contribution Based)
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
      () => setStep(10), // Target Date
    );
  }

  // Step 10: Target Date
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
      () => setStep(11), // Review Plan
    );
  }

  function handleTargetDateSkip() {
    setTargetDateOption("decide_later");
    setTargetDate(null);
    setStep(11); // Review Plan
  }

  // Step 11: Review Plan
  function handleComplete() {
    void persist(
      async () => {
        await completePreparing({
          timeline: "within_3_months", // not used for pregnant, but required
          services: [], // not used for pregnant, but required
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
      () => setStep(12), // First Contribution
    );
  }

  // Step 12: First Contribution
  function handleFirstContributionComplete() {
    setCompleted(true);
    redirectTimer.current = setTimeout(() => router.push(ROUTES.dashboard), 1800);
  }

  const reviewData: PreparingOnboardingData = {
    timeline: "within_3_months",
    services: [],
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
    <PregnantWizard currentStep={step} onBack={goBack} completed={completed}>
      {/* Step 1: Pregnant Info */}
      {step === 1 && (
        <PregnantInfo
          onContinue={handleInfoContinue}
          loading={loading}
        />
      )}

      {/* Step 2: Trimester Selection */}
      {step === 2 && (
        <TrimesterSelection
          selectedValue={trimester}
          onSelect={handleTrimesterSelect}
          onContinue={handleTrimesterContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 3: EDD Selection */}
      {step === 3 && (
        <EDDSelection
          selectedValue={edd}
          onSelect={handleEddSelect}
          onContinue={handleEddContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 4: Health Cover */}
      {step === 4 && (
        <HealthCoverSelection
          selectedValue={healthCover}
          onSelect={handleHealthCoverSelect}
          onContinue={handleHealthCoverContinue}
          timeline="within_3_months"
          services={[]}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 5: Saving Purpose (only if healthCover === "yes") */}
      {step === 5 && healthCover === "yes" && (
        <SavingPurposeSelection
          selectedValue={savingPurpose}
          onSelect={handleSavingPurposeSelect}
          onContinue={handleSavingPurposeContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 6: Hospital Selection */}
      {step === 6 && (
        <HospitalSelection
          selectedValue={hospitalId}
          onSelect={handleHospitalSelect}
          onContinue={handleHospitalContinue}
          onSkip={handleHospitalSkip}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 7: Strategy Selection */}
      {step === 7 && (
        <StrategySelection
          selectedValue={strategy}
          onSelect={handleStrategySelect}
          onContinue={handleStrategyContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 8: Goal Amount (Goal Based) OR Contribution Frequency (Contribution Based) */}
      {step === 8 && strategy === "goal_based" && (
        <GoalAmountSelection
          selectedValue={goalAmount}
          onSelect={handleGoalAmountSelect}
          onContinue={handleGoalAmountContinue}
          loading={loading}
          error={error}
        />
      )}
      {step === 8 && strategy === "contribution_based" && (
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

      {/* Step 9: Contribution Frequency (Goal Based) OR Contribution Amount (Contribution Based) */}
      {step === 9 && strategy === "goal_based" && (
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
      {step === 9 && strategy === "contribution_based" && (
        <ContributionAmountSelection
          selectedValue={contributionAmount}
          frequency={contributionFrequency}
          onSelect={handleContributionAmountSelect}
          onContinue={handleContributionAmountContinue}
          loading={loading}
          error={error}
        />
      )}

      {/* Step 10: Target Date (both flows) */}
      {step === 10 && (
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

      {/* Step 11: Review Plan */}
      {step === 11 && (
        <ReviewPlan
          data={reviewData}
          onComplete={handleComplete}
          loading={loading}
        />
      )}

      {/* Step 12: First Contribution */}
      {step === 12 && (
        <FirstContribution
          data={reviewData}
          onComplete={handleFirstContributionComplete}
          loading={loading}
          journeyType="pregnant"
        />
      )}
    </PregnantWizard>
  );
}