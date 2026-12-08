import type { PlanStatus } from "../types/plans.types";

const statusConfig: Record<
  string,
  {
    label: string;
    background: string;
    color: string;
  }
> = {
  active: {
    label: "Active",
    background: "#ECFDF3",
    color: "#16A36A",
  },

  completed: {
    label: "Completed",
    background: "#ECFDF3",
    color: "#16A36A",
  },

  paused: {
    label: "Paused",
    background: "#FEF3C7",
    color: "#92400E",
  },

  cancelled: {
    label: "Cancelled",
    background: "#FFF0F7",
    color: "#E92B86",
  },

  pending: {
    label: "Pending",
    background: "#FEF3C7",
    color: "#92400E",
  },

  draft: {
    label: "Draft",
    background: "#F2F4F7",
    color: "#64748B",
  },
};

const fallbackStatus = {
  label: "Active",
  background: "#ECFDF3",
  color: "#16A36A",
};

export default function PlanStatusBadge({
  status,
}: {
  status: PlanStatus | string;
}) {
  const config =
    statusConfig[String(status).toLowerCase()] ??
    fallbackStatus;

  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
      style={{
        backgroundColor: config.background,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  );
}