// Mock auth API service - replace with real API calls when backend is ready

export interface OnboardingStatus {
  hasCompletedOnboarding: boolean;
  hasMadeFirstContribution: boolean;
  onboardingStep: number;
  journeyType: "preparing" | "pregnant" | "after-baby" | null;
}

// Mock delay to simulate network request
const mockDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Check if user has completed onboarding and made first contribution
 * Returns onboarding status to determine redirect destination
 */
export async function getOnboardingStatus(): Promise<OnboardingStatus> {
  console.log("[Mock API] getOnboardingStatus");
  await mockDelay();
  
  // TODO: Replace with real API call to backend
  // For now, simulate based on localStorage or mock data
  
  // Check if user has completed onboarding in localStorage (mock)
  const completedOnboarding = localStorage.getItem("mamasure_onboarding_completed") === "true";
  const hasFirstContribution = localStorage.getItem("mamasure_first_contribution") === "true";
  const onboardingStep = parseInt(localStorage.getItem("mamasure_onboarding_step") || "0", 10);
  const journeyType = (localStorage.getItem("mamasure_journey_type") as "preparing" | "pregnant" | "after-baby" | null);
  
  return {
    hasCompletedOnboarding: completedOnboarding && hasFirstContribution,
    hasMadeFirstContribution: hasFirstContribution,
    onboardingStep,
    journeyType,
  };
}

/**
 * Mark onboarding as completed
 */
export async function completeOnboarding(data: {
  journeyType: "preparing" | "pregnant" | "after-baby";
  step: number;
}): Promise<void> {
  console.log("[Mock API] completeOnboarding:", data);
  await new Promise(resolve => setTimeout(resolve, 300));
  
  localStorage.setItem("mamasure_onboarding_completed", "true");
  localStorage.setItem("mamasure_onboarding_step", data.step.toString());
  localStorage.setItem("mamasure_journey_type", data.journeyType);
}

/**
 * Mark first contribution as made
 */
export async function markFirstContribution(): Promise<void> {
  console.log("[Mock API] markFirstContribution");
  await new Promise(resolve => setTimeout(resolve, 300));
  
  localStorage.setItem("mamasure_first_contribution", "true");
}

/**
 * Reset onboarding status (for testing)
 */
export async function resetOnboardingStatus(): Promise<void> {
  console.log("[Mock API] resetOnboardingStatus");
  await new Promise(resolve => setTimeout(resolve, 100));
  
  localStorage.removeItem("mamasure_onboarding_completed");
  localStorage.removeItem("mamasure_first_contribution");
  localStorage.removeItem("mamasure_onboarding_step");
  localStorage.removeItem("mamasure_journey_type");
}