"use client";

import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
} from "lucide-react";
import { useRouter } from "next/navigation";

import type { Contribution } from "../types/contributions.types";
import ContributionStatusBadge from "./ContributionStatusBadge";

const PRIMARY = "#7B19E6";
const NAVY = "#101B4D";
const MUTED = "#64748B";
const BORDER = "#E5E7EB";
const WARM_WHITE = "#FCFCFD";
const SOFT_PURPLE = "#F6EEFF";
const SOFT_GREEN = "#ECFDF3";
const SUCCESS = "#16A36A";

function formatKES(value: string | number) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "KES 0";
  }

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(number);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ContributionCard({
  contribution,
}: {
  contribution: Contribution;
}) {
  const router = useRouter();

  return (
    <article
      className="rounded-3xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
      style={{ borderColor: BORDER }}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: SOFT_PURPLE,
            color: PRIMARY,
          }}
        >
          <CircleDollarSign size={22} />
        </div>

        <ContributionStatusBadge
          status={contribution.status}
        />
      </div>

      <div className="mt-5">
        <p
          className="text-xs font-medium"
          style={{ color: MUTED }}
        >
          Contribution amount
        </p>

        <h2
          className="mt-1 text-2xl font-bold tracking-tight"
          style={{ color: NAVY }}
        >
          {formatKES(contribution.amount)}
        </h2>
      </div>

      <div className="mt-6 space-y-3">
        <div
          className="flex items-center justify-between rounded-2xl p-4"
          style={{ backgroundColor: SOFT_PURPLE }}
        >
          <div className="flex items-center gap-3">
            <CalendarDays
              size={18}
              style={{ color: PRIMARY }}
            />

            <div>
              <p
                className="text-xs font-medium"
                style={{ color: MUTED }}
              >
                Contribution date
              </p>

              <p
                className="mt-1 text-sm font-semibold"
                style={{ color: NAVY }}
              >
                {formatDate(
                  contribution.contribution_date,
                )}
              </p>
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-between rounded-2xl p-4"
          style={{ backgroundColor: SOFT_GREEN }}
        >
          <div className="flex items-center gap-3">
            <CircleDollarSign
              size={18}
              style={{ color: SUCCESS }}
            />

            <div>
              <p
                className="text-xs font-medium"
                style={{ color: MUTED }}
              >
                Payment provider
              </p>

              <p
                className="mt-1 text-sm font-semibold"
                style={{ color: NAVY }}
              >
                {contribution.payment_provider ||
                  "M-Pesa"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          router.push(
            `/dashboard/contributions/${contribution.id}`,
          )
        }
        className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition hover:opacity-90"
        style={{
          backgroundColor: PRIMARY,
        }}
      >
        View contribution
        <ArrowRight size={17} />
      </button>
    </article>
  );
}