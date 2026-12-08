import { getDashboard } from "@/features/dashboard/services/dashboard.api";
import DashboardHome from "@/features/dashboard/components/DashboardHome";
import type { DashboardSummary } from "@/features/dashboard/types/dashboard.types";

// Mock user for development
const mockUser = {
  id: "user_123",
  email: "user@example.com",
  user_metadata: { full_name: "MamaSure User" },
};

// Mock dashboard data for development - matches onboarding data collected
const mockDashboard: DashboardSummary = {
  user: {
    id: "user_123",
    full_name: "MamaSure User",
    phone_number: "+254 700 000 000",
  },
  plan: {
    id: "plan_123",
    target_amount: 150000,
    current_balance: 45000,
    contribution_amount: 5000,
    contribution_frequency: "weekly",
    target_date: "2026-12-15",
    status: "active",
    planning_method: "goal_based",
  },
  progress: {
    current_balance: 45000,
    target_amount: 150000,
    remaining_amount: 105000,
    progress_percentage: 30,
    status: "on_track",
  },
  journey: {
    stage: "Preparing for pregnancy",
    pregnancy_stage: "Pre-conception",
    week: 0,
    total_weeks: 40,
    expected_delivery_date: "2027-08-20",
    trimester: undefined,
    trying_timeline: "6_to_12_months",
  },
  preparation: {
    health_cover: "yes",
    saving_purpose: "emergency_costs",
    hospital: {
      id: "hospital_1",
      name: "Nairobi Women's Hospital",
      location: "Nairobi, Kenya",
      tier: "Tier 1",
      partner: true,
    },
    needs: [
      {
        key: "antenatal_care",
        label: "Antenatal Care",
        description: "Check-ups and scans before and during pregnancy.",
        status: "planned",
        estimated_cost: 15000,
      },
      {
        key: "delivery",
        label: "Delivery",
        description: "Labour and delivery costs.",
        status: "in_progress",
        hospital_id: "hospital_1",
        estimated_cost: 80000,
      },
      {
        key: "hospital_stay",
        label: "Hospital Stay",
        description: "Maternity ward charges.",
        status: "planned",
        estimated_cost: 30000,
      },
      {
        key: "postnatal_care",
        label: "Postnatal Care",
        description: "Recovery and follow-up care.",
        status: "planned",
        estimated_cost: 20000,
      },
    ],
  },
  recent_contributions: [
    {
      id: "contrib_001",
      amount: 5000,
      date: "2026-10-25",
      status: "completed",
    },
    {
      id: "contrib_002",
      amount: 5000,
      date: "2026-10-18",
      status: "completed",
    },
    {
      id: "contrib_003",
      amount: 5000,
      date: "2026-10-11",
      status: "completed",
    },
  ],
};

export default async function DashboardPage() {
  const user = mockUser;

  let dashboard: DashboardSummary = mockDashboard;
  try {
    const apiData = await getDashboard();
    if (apiData && Object.keys(apiData).length > 0) {
      dashboard = { ...mockDashboard, ...apiData };
    }
  } catch (error) {
    console.error("Dashboard API error:", error);
  }

  const fullName = user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "there";

  return (
    <DashboardHome
      data={dashboard}
      fullName={fullName}
      withNavigation={false}
    />
  );
}