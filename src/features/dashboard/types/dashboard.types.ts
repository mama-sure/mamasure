export interface DashboardSummary {
  user?: {
    id?: string;
    full_name?: string;
    phone_number?: string;
  };

  plan?: {
    id?: string;
    target_amount?: number;
    current_balance?: number;
    contribution_amount?: number;
    contribution_frequency?: string;
    target_date?: string;
    status?: string;
    planning_method?: "goal_based" | "contribution_based";
  } | null;

  progress?: {
    current_balance?: number;
    target_amount?: number;
    remaining_amount?: number;
    progress_percentage?: number;
    status?: string;
  } | null;

  journey?: {
    stage?: string;
    pregnancy_stage?: string;
    week?: number;
    total_weeks?: number;
    expected_delivery_date?: string;
    trimester?: "first_trimester" | "second_trimester" | "third_trimester";
    trying_timeline?: string;
  } | null;

  preparation?: {
    needs?: Array<{
      key: string;
      label: string;
      description: string;
      status: "planned" | "in_progress" | "completed";
      hospital_id?: string;
      estimated_cost?: number;
    }>;
    health_cover?: "yes" | "no" | "not_sure";
    saving_purpose?: "substitute" | "top_up" | "emergency_costs" | "other";
    hospital?: {
      id: string;
      name: string;
      location: string;
      tier: string;
      partner: boolean;
    } | null;
  } | null;

  recent_contributions?: Array<{
    id: string;
    amount: number;
    date: string;
    status: "completed" | "pending" | "failed";
    plan_id?: string;
  }> | null;
}