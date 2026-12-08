import type { ContributionStatus } from "../types/contributions.types";

interface StatusConfig {
  label: string;
  background: string;
  color: string;
}

const statusConfig: Record<string, StatusConfig> = {
  pending: {
    label: "Pending",
    background: "#FEF3C7",
    color: "#92400E",
  },

  successful: {
    label: "Successful",
    background: "#ECFDF3",
    color: "#16A36A",
  },

  completed: {
    label: "Completed",
    background: "#ECFDF3",
    color: "#16A36A",
  },

  failed: {
    label: "Failed",
    background: "#FFF0F7",
    color: "#E92B86",
  },

  cancelled: {
    label: "Cancelled",
    background: "#FFF0F7",
    color: "#E92B86",
  },

  processing: {
    label: "Processing",
    background: "#F6EEFF",
    color: "#7B19E6",
  },
};

const fallbackStatus: StatusConfig = {
  label: "Pending",
  background: "#FEF3C7",
  color: "#92400E",
};

function formatStatus(status: string) {
  return status
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

export default function ContributionStatusBadge({
  status,
}: {
  status: ContributionStatus;
}) {
  const normalizedStatus = String(status)
    .trim()
    .toLowerCase();

  const config =
    statusConfig[normalizedStatus] ??
    fallbackStatus;

  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
      style={{
        backgroundColor: config.background,
        color: config.color,
      }}
    >
      {statusConfig[normalizedStatus]
        ? config.label
        : formatStatus(String(status))}
    </span>
  );
}