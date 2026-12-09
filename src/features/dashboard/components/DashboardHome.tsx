"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import {
  AlertCircle,
  ArrowRight,
  Baby,
  BedDouble,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Hospital,
  MapPin,
  PiggyBank,
  Plus,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  User,
  Wallet,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";

import type { DashboardSummary } from "../types/dashboard.types";

/* -------------------------------------------------------------------------- */
/*  Routes, navigation and types                                              */
/* -------------------------------------------------------------------------- */

const ROUTES = {
  home: "/dashboard",
  plans: "/dashboard/plans",
  planning: "/dashboard/planning",
  contributions: "/dashboard/contributions",
  newContribution: "/dashboard/contributions/new",
  journey: "/dashboard/journey",
  hospitals: "/dashboard/hospitals",
  reminders: "/dashboard/reminders",
  education: "/dashboard/education",
  profile: "/dashboard/profile",
} as const;

const contributionRoute = (id: string) => `${ROUTES.contributions}/${id}`;

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: ROUTES.home, label: "Home", icon: Home },
  { href: ROUTES.plans, label: "Savings", icon: PiggyBank },
  { href: ROUTES.contributions, label: "Contributions", icon: Wallet },
  { href: ROUTES.journey, label: "Journey", icon: Route },
  { href: ROUTES.hospitals, label: "Hospitals", icon: Hospital },
  { href: ROUTES.reminders, label: "Reminders", icon: CalendarDays },
  { href: ROUTES.education, label: "Learn", icon: GraduationCap },
  { href: ROUTES.profile, label: "Profile", icon: User },
];

const MOBILE_TABS: string[] = [ROUTES.home, ROUTES.plans, ROUTES.journey, ROUTES.profile];

/** Destinations that are not in the phone tab bar, so they stay reachable on phones. */
const EXPLORE: { href: string; label: string; icon: LucideIcon }[] = [
  { href: ROUTES.contributions, label: "Contributions", icon: Wallet },
  { href: ROUTES.hospitals, label: "Hospitals", icon: Hospital },
  { href: ROUTES.reminders, label: "Reminders", icon: CalendarDays },
  { href: ROUTES.education, label: "Learn", icon: GraduationCap },
];

const NEED_ICONS: Record<string, LucideIcon> = {
  antenatal_care: Stethoscope,
  delivery: Baby,
  hospital_stay: BedDouble,
  postnatal_care: HeartPulse,
};

type Plan = NonNullable<DashboardSummary["plan"]>;
type Journey = NonNullable<DashboardSummary["journey"]>;
type Preparation = NonNullable<DashboardSummary["preparation"]>;
type Need = NonNullable<Preparation["needs"]>[number];
type Contribution = NonNullable<DashboardSummary["recent_contributions"]>[number];

type TxState = "completed" | "pending" | "failed" | "cancelled" | "other";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const CARD = "rounded-3xl border border-[#E9E5F0] bg-white p-5 shadow-[0_2px_10px_rgba(16,27,77,0.035)] sm:p-6 xl:p-7";

function formatKES(value: number | null | undefined) {
  const n = typeof value === "number" && Number.isFinite(value) ? value : 0;
  // currencyDisplay "code" always prints "KES"; the default local symbol ("Ksh"/"KSh") varies by device and can differ between server and browser.
  return new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", currencyDisplay: "code", maximumFractionDigits: 0 }).format(n);
}

function toNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Date-only strings are read as local dates so the day never shifts with the time zone. */
function parseDate(date?: string | null) {
  if (!date) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(date);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(date: string | Date | null | undefined, fallback = "Not set") {
  const d = typeof date === "string" ? parseDate(date) : date;
  if (!d) return fallback;
  return new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

function formatShortDate(d: Date) {
  return new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", month: "short" }).format(d);
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysBetween(from: Date, to: Date) {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

function addPeriod(from: Date | null, frequency: string | undefined) {
  if (!from || !frequency) return null;
  const d = new Date(from.getTime());
  switch (frequency) {
    case "daily":
      d.setDate(d.getDate() + 1);
      return d;
    case "weekly":
      d.setDate(d.getDate() + 7);
      return d;
    case "biweekly":
      d.setDate(d.getDate() + 14);
      return d;
    case "monthly":
      d.setMonth(d.getMonth() + 1);
      return d;
    default:
      return null;
  }
}

function relativeDays(diff: number) {
  if (diff < 0) return `overdue by ${Math.abs(diff)} day${Math.abs(diff) === 1 ? "" : "s"}`;
  if (diff === 0) return "due today";
  if (diff === 1) return "due tomorrow";
  return `due in ${diff} days`;
}

function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

function humanize(value?: string | null) {
  if (!value) return "";
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getTrimesterLabel(trimester?: string | null) {
  if (!trimester) return "";
  const map: Record<string, string> = {
    first_trimester: "First trimester",
    second_trimester: "Second trimester",
    third_trimester: "Third trimester",
  };
  return map[trimester] ?? humanize(trimester);
}

function txState(status: string): TxState {
  const s = status.toLowerCase();
  if (s === "completed") return "completed";
  if (s === "pending") return "pending";
  if (s === "failed") return "failed";
  if (s === "cancelled" || s === "canceled") return "cancelled";
  return "other";
}

function dateValue(c: Contribution) {
  return parseDate(c.date)?.getTime() ?? 0;
}

/* -------------------------------------------------------------------------- */
/*  Hooks                                                                     */
/* -------------------------------------------------------------------------- */

/** Today's date, available only after hydration so server and client markup match. */
function useToday(): Date | null {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setToday(new Date()));
    return () => cancelAnimationFrame(id);
  }, []);
  return today;
}

/** Online status, available only after hydration so server and client markup match. */
function subscribeOnline(callback: (online: boolean) => void): () => void {
  // Only run in client
  if (typeof window === "undefined") return () => {};

  window.addEventListener("online", () => callback(true));
  window.addEventListener("offline", () => callback(false));
  return () => {
    window.removeEventListener("online", () => callback(true));
    window.removeEventListener("offline", () => callback(false));
  };
}

function useRefresh() {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const refresh = useCallback(() => startTransition(() => router.refresh()), [router]);
  return { refresh, refreshing };
}

const PULL_THRESHOLD = 70;

/** Touch pull-to-refresh for phones (installed PWAs have no browser pull-to-refresh). */
function usePullToRefresh(refresh: () => void) {
  const [pull, setPull] = useState(0);
  const startY = useRef<number | null>(null);
  const pullRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const phone = window.matchMedia("(max-width: 767px)");

    const onStart = (e: TouchEvent) => {
      if (typeof window === "undefined") return;
      const touch = e.touches[0];
      // Check these values only after hydration when window is available
      startY.current = touch && phone.matches && window.scrollY <= 0 ? touch.clientY : null;
    };
    const onMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (startY.current === null || !touch) return;
      const dy = touch.clientY - startY.current;
      const next = dy > 0 ? Math.min(dy * 0.5, 110) : 0;
      pullRef.current = next;
      setPull(next);
    };
    const onEnd = () => {
      if (startY.current === null) return;
      startY.current = null;
      const reached = pullRef.current >= PULL_THRESHOLD;
      pullRef.current = 0;
      setPull(0);
      if (reached) refresh();
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [refresh]);

  return pull;
}

/* -------------------------------------------------------------------------- */
/*  Small building blocks                                                     */
/* -------------------------------------------------------------------------- */

function SectionHeader({ id, title, href, linkLabel }: { id: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id={id} className="text-lg font-bold tracking-tight text-[#101B4D]">
        {title}
      </h2>
      {href && linkLabel && (
        <Link
          href={href}
          className="-mr-2 inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[#7B19E6] outline-none transition hover:bg-[#F6EEFF] focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
        >
          {linkLabel}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function NeedPill({ status }: { status: string }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F7F1] px-2.5 py-1 text-xs font-semibold text-[#0F7A50]">
        <Check size={12} strokeWidth={3} aria-hidden="true" /> Done
      </span>
    );
  if (status === "in_progress")
    return <span className="rounded-full bg-[#F1E5FF] px-2.5 py-1 text-xs font-semibold text-[#5A1FA8]">In progress</span>;
  return <span className="rounded-full bg-[#F2F4F7] px-2.5 py-1 text-xs font-semibold text-[#475467]">Planned</span>;
}

function TxPill({ status }: { status: string }) {
  const state = txState(status);
  const base = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold";
  if (state === "completed")
    return (
      <span className={`${base} bg-[#E7F7F1] text-[#0F7A50]`}>
        <Check size={12} strokeWidth={3} aria-hidden="true" /> Completed
      </span>
    );
  if (state === "pending")
    return (
      <span className={`${base} bg-[#FFFAEB] text-[#B54708]`}>
        <Clock size={12} aria-hidden="true" /> Pending
      </span>
    );
  if (state === "failed")
    return (
      <span className={`${base} bg-[#FEF3F2] text-[#B42318]`}>
        <X size={12} strokeWidth={3} aria-hidden="true" /> Failed
      </span>
    );
  if (state === "cancelled")
    return (
      <span className={`${base} bg-[#F2F4F7] text-[#475467]`}>
        <X size={12} strokeWidth={3} aria-hidden="true" /> Cancelled
      </span>
    );
  return <span className={`${base} bg-[#F2F4F7] text-[#475467]`}>{humanize(status) || "Unknown"}</span>;
}

function ProgressBar({ value, label, valueText, tone = "light" }: { value: number; label: string; valueText: string; tone?: "light" | "brand" }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      aria-valuetext={valueText}
      className={`h-3 overflow-hidden rounded-full ${tone === "light" ? "bg-white/25" : "bg-[#EDE3FA]"}`}
    >
      <div
        className={`db-grow h-full rounded-full ${tone === "light" ? "bg-white" : "bg-[#7B19E6]"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Navigation: rail on tablet, sidebar on desktop, tab bar on phones         */
/* -------------------------------------------------------------------------- */

function isActive(pathname: string, href: string) {
  return href === ROUTES.home ? pathname === href : pathname.startsWith(href);
}

function Sidebar({ fullName }: { fullName: string }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col border-r border-[#E8E7EF] bg-white/95 px-3 py-5 shadow-[4px_0_24px_rgba(16,27,77,0.025)] backdrop-blur-xl md:flex xl:w-[264px] xl:px-4">
      <Link
        href={ROUTES.home}
        aria-label="MamaSure home"
        className="flex items-center gap-2.5 rounded-xl px-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#7B19E6] text-white">
          <Heart size={21} fill="currentColor" aria-hidden="true" />
        </span>
        <span className="hidden text-xl font-bold tracking-tight text-[#101B4D] xl:block">
          Mama<span className="text-[#7B19E6]">Sure</span>
        </span>
      </Link>

      <nav aria-label="Main" className="mt-8 flex-1 space-y-1 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              title={label}
              aria-current={active ? "page" : undefined}
              className={`flex h-12 items-center justify-center gap-3 rounded-xl text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[#7B19E6] xl:justify-start xl:px-4 ${
                active ? "bg-[#F6EEFF] font-semibold text-[#7B19E6]" : "font-medium text-[#475467] hover:bg-[#F7F5FC] hover:text-[#101B4D]"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
              <span className="hidden xl:inline">{label}</span>
            </Link>
          );
        })}
      </nav>

      <Link
        href={ROUTES.profile}
        aria-label={`${fullName}, view profile`}
        className="mt-3 flex items-center justify-center gap-3 rounded-xl border border-[#E8E7EF] p-2 outline-none transition hover:bg-[#F7F5FC] focus-visible:ring-2 focus-visible:ring-[#7B19E6] xl:justify-start"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F1E5FF] text-sm font-bold text-[#7B19E6]" aria-hidden="true">
          {fullName.trim().charAt(0).toUpperCase() || "M"}
        </span>
        <span className="hidden min-w-0 xl:block">
          <span className="block truncate text-sm font-semibold text-[#101B4D]">{fullName}</span>
          <span className="block text-xs text-[#64748B]">View profile</span>
        </span>
      </Link>
    </aside>
  );
}

function MobileHeader({ greeting, fullName }: { greeting: string; fullName: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8E7EF] bg-white/95 pt-[env(safe-area-inset-top)] shadow-[0_2px_14px_rgba(16,27,77,0.025)] backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        <Link
          href={ROUTES.profile}
          className="flex min-w-0 items-center gap-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#F1E5FF] text-base font-bold text-[#7B19E6]" aria-hidden="true">
            {fullName.trim().charAt(0).toUpperCase() || "M"}
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-[#64748B]">{greeting}</span>
            <span className="block truncate text-base font-bold leading-tight text-[#101B4D]">{getFirstName(fullName)}</span>
          </span>
        </Link>
        <Link
          href={ROUTES.reminders}
          aria-label="Reminders and notifications"
          className="grid size-11 place-items-center rounded-full border border-[#E8E7EF] text-[#101B4D] outline-none transition active:scale-95 focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
        >
          <Bell size={20} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const tabs = NAV.filter((n) => MOBILE_TABS.includes(n.href));
  const left = tabs.slice(0, 2);
  const right = tabs.slice(2);

  const renderTab = ({ href, label, icon: Icon }: (typeof NAV)[number]) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl outline-none transition active:scale-95 focus-visible:ring-2 focus-visible:ring-[#7B19E6] ${
          active ? "text-[#7B19E6]" : "text-[#475467]"
        }`}
      >
        {active && <span className="absolute top-0 h-1 w-6 rounded-full bg-[#7B19E6]" aria-hidden="true" />}
        <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
        <span className="text-[11px] font-semibold">{label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E8E7EF] bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_28px_rgba(16,27,77,0.055)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex max-w-md items-end justify-between">
        {left.map(renderTab)}
        <Link
          href={ROUTES.newContribution}
          aria-label="Add contribution"
          className="relative -mt-5 flex flex-1 flex-col items-center gap-1 outline-none"
        >
          <span className="grid size-14 place-items-center rounded-full bg-[#7B19E6] text-white shadow-[0_8px_20px_-8px_rgba(123,25,230,0.8)] ring-4 ring-white transition active:scale-95">
            <Plus size={26} aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold text-[#7B19E6]">Contribute</span>
        </Link>
        {right.map(renderTab)}
      </div>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dashboard sections                                                        */
/* -------------------------------------------------------------------------- */

interface Cta {
  label: string;
  href: string;
}

function SavingsOverview({
  hasPlan,
  target,
  saved,
  remaining,
  percentage,
  goalReached,
  status,
  targetDate,
  daysToTarget,
  primary,
  secondary,
  next,
}: {
  hasPlan: boolean;
  target: number;
  saved: number;
  remaining: number;
  percentage: number;
  goalReached: boolean;
  status?: string;
  targetDate: Date | null;
  daysToTarget: number | null;
  primary: Cta;
  secondary: Cta | null;
  next: { amount: number; frequency?: string; due: Date | null; diff: number | null } | null;
}) {
  const hasTarget = target > 0;

  return (
    <section aria-labelledby="savings-heading" className="db-rise relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#7020D8] via-[#7B19E6] to-[#5A25B5] p-5 text-white shadow-[0_18px_45px_-24px_rgba(91,37,181,0.7)] sm:p-7 xl:p-8">
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-white/[0.08] blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/4 -z-10 size-56 rounded-full bg-[#E92B86]/20 blur-3xl" />
      <div className="flex items-center justify-between gap-3">
        <h2 id="savings-heading" className="text-sm font-medium text-white/90">
          {hasPlan ? "Saved so far" : "Your savings plan"}
        </h2>
        {hasPlan && status && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
            {humanize(status)}
          </span>
        )}
      </div>

      {hasPlan ? (
        <>
          <p className="mt-2 text-[clamp(2rem,10.5vw,2.75rem)] font-bold leading-none tracking-tight tabular-nums sm:text-5xl xl:text-6xl">
            {formatKES(saved)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
            {hasTarget
              ? goalReached
                ? `You\u2019ve reached your ${formatKES(target)} goal.`
                : `${Math.round(percentage)}% of your ${formatKES(target)} goal`
              : "Add a goal amount to start tracking your progress."}
          </p>

          {hasTarget && (
            <div className="mt-5">
              <ProgressBar
                value={percentage}
                label="Savings progress"
                valueText={`${Math.round(percentage)}% saved: ${formatKES(saved)} of ${formatKES(target)}`}
              />
              <dl className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-white/85">Remaining</dt>
                  <dd className="mt-0.5 text-base font-semibold tabular-nums sm:text-lg">{goalReached ? "Goal reached" : formatKES(remaining)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-white/85">Target date</dt>
                  <dd className="mt-0.5 text-base font-semibold sm:text-lg">{targetDate ? formatDate(targetDate) : "Not set"}</dd>
                  {targetDate && daysToTarget !== null && !goalReached && (
                    <dd className="text-xs text-white/85">{daysToTarget > 0 ? `${daysToTarget} days left` : "Target date has passed"}</dd>
                  )}
                </div>
              </dl>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Start saving for your maternity costs</p>
          <p className="mt-2 max-w-md text-sm text-white/90 sm:text-base">
            Set a goal, choose how often to contribute and track your progress here.
          </p>
        </>
      )}

      <div className="mt-5 flex gap-2.5 sm:mt-6 sm:gap-3">
        <Link
          href={primary.href}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#7020D8] outline-none transition hover:bg-[#F6EEFF] focus-visible:ring-4 focus-visible:ring-white/50 active:scale-[0.98] sm:flex-none sm:px-7"
        >
          {primary.href === ROUTES.newContribution && <Plus size={18} aria-hidden="true" />}
          {primary.label}
        </Link>
        {secondary && (
          <Link
            href={secondary.href}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/50 px-4 text-sm font-semibold text-white outline-none transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-white/40 active:scale-[0.98] sm:px-6"
          >
            {secondary.label}
          </Link>
        )}
      </div>

      {next && (
        <p className="mt-4 flex items-start gap-2 text-sm text-white/90">
          <Clock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Next contribution:{" "}
            <span className="font-semibold text-white">
              {formatKES(next.amount)}
              {next.frequency ? ` ${next.frequency}` : ""}
            </span>
            {next.due && next.diff !== null ? ` \u00b7 ${formatShortDate(next.due)} (${relativeDays(next.diff)})` : ""}
          </span>
        </p>
      )}
    </section>
  );
}

interface NextAction {
  tone: "alert" | "info" | "default";
  icon: LucideIcon;
  title: string;
  body: string;
  cta: Cta;
}

const ACTION_TONES = {
  alert: { box: "border-[#FDA29B] bg-[#FEF3F2]", icon: "text-[#B42318]", btn: "border-[#B42318]/50 text-[#B42318]" },
  info: { box: "border-[#FEDF89] bg-[#FFFAEB]", icon: "text-[#B54708]", btn: "border-[#B54708]/50 text-[#B54708]" },
  default: { box: "border-[#E4D4F9] bg-[#F6EEFF]", icon: "text-[#7B19E6]", btn: "border-[#7B19E6]/50 text-[#7B19E6]" },
} as const;

function NextActionCard({ action }: { action: NextAction }) {
  const tone = ACTION_TONES[action.tone];
  const Icon = action.icon;
  return (
    <section aria-labelledby="next-action-heading" className={`db-rise rounded-3xl border p-5 shadow-[0_4px_16px_rgba(16,27,77,0.035)] sm:p-6 ${tone.box}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-white ${tone.icon}`}>
            <Icon size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="next-action-heading" className="font-bold leading-snug text-[#101B4D]">
              {action.title}
            </h2>
            <p className="mt-0.5 text-sm text-[#334155]">{action.body}</p>
          </div>
        </div>
        <Link
          href={action.cta.href}
          className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border bg-white px-5 text-sm font-semibold outline-none transition hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-[#7B19E6] active:scale-[0.98] ${tone.btn}`}
        >
          {action.cta.label}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function JourneySummary({ journey }: { journey: Journey | undefined }) {
  const week = toNumber(journey?.week);
  const totalWeeks = toNumber(journey?.total_weeks) || 40;
  const trimester = getTrimesterLabel(journey?.trimester);
  const dueDate = journey?.expected_delivery_date;
  const showDue = Boolean(dueDate) && (week > 0 || Boolean(trimester));
  const hasJourney = Boolean(journey && (journey.stage || journey.pregnancy_stage || week > 0 || trimester || journey.trying_timeline));
  const pct = week > 0 ? Math.min((week / totalWeeks) * 100, 100) : 0;

  return (
    <section aria-labelledby="journey-heading" className={`db-rise ${CARD}`}>
      <SectionHeader id="journey-heading" title="Your journey" href={ROUTES.journey} linkLabel="Details" />

      {!hasJourney ? (
        <p className="text-sm text-[#475467]">
          Add where you are in your journey so we can keep your plan relevant.{" "}
          <Link href={ROUTES.journey} className="font-semibold text-[#7B19E6] underline-offset-2 hover:underline">
            Add journey details
          </Link>
        </p>
      ) : (
        <>
          {journey?.stage && <p className="font-semibold text-[#101B4D]">{journey.stage}</p>}

          {week > 0 && (
            <div className="mt-3">
              <div className="mb-2 flex items-baseline justify-between text-sm">
                <span className="font-semibold text-[#101B4D]">Week {week}</span>
                <span className="text-[#64748B]">of {totalWeeks}</span>
              </div>
              <ProgressBar value={pct} label="Pregnancy progress" valueText={`Week ${week} of ${totalWeeks}`} tone="brand" />
            </div>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {journey?.pregnancy_stage && (
              <div>
                <dt className="text-xs text-[#64748B]">Stage</dt>
                <dd className="font-semibold text-[#101B4D]">{journey.pregnancy_stage}</dd>
              </div>
            )}
            {trimester && (
              <div>
                <dt className="text-xs text-[#64748B]">Trimester</dt>
                <dd className="font-semibold text-[#101B4D]">{trimester}</dd>
              </div>
            )}
            {showDue && (
              <div>
                <dt className="text-xs text-[#64748B]">Expected delivery</dt>
                <dd className="font-semibold text-[#101B4D]">{formatDate(dueDate)}</dd>
              </div>
            )}
            {week === 0 && journey?.trying_timeline && (
              <div>
                <dt className="text-xs text-[#64748B]">Planning for</dt>
                <dd className="font-semibold text-[#101B4D]">{humanize(journey.trying_timeline)}</dd>
              </div>
            )}
          </dl>
        </>
      )}
    </section>
  );
}

function PreparationTracker({ needs, saved }: { needs: Need[]; saved: number }) {
  const total = needs.length;
  const completed = needs.filter((n) => String(n.status) === "completed").length;
  const readyPct = total > 0 ? (completed / total) * 100 : 0;
  const missingCosts = needs.some((n) => n.estimated_cost == null);
  const estimated = needs.reduce((sum, n) => sum + toNumber(n.estimated_cost), 0);
  const coverage = estimated > 0 ? Math.min(Math.round((saved / estimated) * 100), 100) : 0;
  const visible = needs.slice(0, 5);

  return (
    <section aria-labelledby="prep-heading" className={`db-rise ${CARD}`}>
      <SectionHeader id="prep-heading" title="Preparing for maternity" href={ROUTES.plans} linkLabel="Manage" />

      {total === 0 ? (
        <div className="rounded-xl bg-[#F8F7FC] p-5">
          <p className="font-semibold text-[#101B4D]">Plan what you&rsquo;ll need</p>
          <p className="mt-1 max-w-md text-sm text-[#475467]">Choose the care you want to prepare for and we&rsquo;ll estimate the costs.</p>
          <Link
            href={ROUTES.planning}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#7B19E6] px-5 text-sm font-semibold text-white outline-none transition hover:bg-[#5A32A3] focus-visible:ring-4 focus-visible:ring-[#7B19E6]/30"
          >
            Plan your costs <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold text-[#101B4D]">
              {completed} of {total} ready
            </span>
            {estimated > 0 && (
              <span className="text-[#64748B]">
                {missingCosts ? "Estimated so far " : "Estimated total "}
                <span className="font-semibold text-[#101B4D]">{formatKES(estimated)}</span>
              </span>
            )}
          </div>
          <ProgressBar value={readyPct} label="Preparation progress" valueText={`${completed} of ${total} preparation items ready`} tone="brand" />

          {estimated > 0 && !missingCosts && (
            <p className="mt-3 text-sm text-[#475467]">
              {coverage >= 100
                ? "Your savings cover the estimated costs."
                : `Your savings cover ${coverage}% of these estimated costs.`}
            </p>
          )}

          <ul className="mt-3 divide-y divide-[#F0ECF7]">
            {visible.map((need) => {
              const Icon = NEED_ICONS[need.key] ?? Sparkles;
              return (
                <li key={need.key}>
                  <Link
                    href={ROUTES.plans}
                    className="-mx-2 flex items-start gap-3.5 rounded-xl px-2 py-3.5 outline-none transition hover:bg-[#FAF8FF] focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#F4EBFF] text-[#7020D8]">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3">
                        <span className="font-semibold leading-tight text-[#101B4D]">{need.label}</span>
                        {need.estimated_cost != null && (
                          <span className="shrink-0 text-sm font-bold tabular-nums text-[#101B4D]">{formatKES(need.estimated_cost)}</span>
                        )}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-[#64748B]">{need.description}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-2">
                        <NeedPill status={String(need.status)} />
                        {need.hospital_id && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#475467]">
                            <MapPin size={12} aria-hidden="true" /> Hospital selected
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {total > visible.length && (
            <Link
              href={ROUTES.plans}
              className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#7B19E6] underline-offset-2 hover:underline"
            >
              View all {total} items <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </>
      )}
    </section>
  );
}

function PlanDetails({ plan, preparation }: { plan: Plan | undefined; preparation: Preparation | undefined }) {
  const hospital = preparation?.hospital;
  const healthCover: string | undefined = preparation?.health_cover;
  const method: string | undefined = plan?.planning_method;
  const frequency = plan?.contribution_frequency;
  const purpose = preparation?.saving_purpose;

  const rows: { icon: LucideIcon; label: string; value: string; sub?: string; href: string; missing: boolean }[] = [
    {
      icon: Hospital,
      label: "Preferred hospital",
      value: hospital?.name ?? "Choose a hospital",
      sub: hospital ? [hospital.tier, hospital.location].filter(Boolean).join(" \u00b7 ") || undefined : "Pick where you\u2019d like to deliver",
      href: ROUTES.hospitals,
      missing: !hospital,
    },
    {
      icon: ShieldCheck,
      label: "Health cover",
      value: healthCover === "yes" ? "Has health cover" : healthCover === "no" ? "No health cover" : "Add health cover details",
      href: ROUTES.planning,
      missing: healthCover !== "yes" && healthCover !== "no",
    },
    {
      icon: Target,
      label: "Saving approach",
      value: method === "goal_based" ? "Goal based" : method === "contribution_based" ? "Contribution based" : "Set up your plan",
      sub:
        plan?.contribution_amount && frequency
          ? `${formatKES(plan.contribution_amount)} ${frequency}`
          : frequency
            ? `${humanize(frequency)} contributions`
            : undefined,
      href: method ? ROUTES.plans : ROUTES.planning,
      missing: !method,
    },
  ];

  return (
    <section aria-labelledby="details-heading" className={`db-rise ${CARD}`}>
      <SectionHeader id="details-heading" title="Plan details" href={ROUTES.planning} linkLabel="Edit" />
      <ul className="-my-1 divide-y divide-[#F0ECF7]">
        {rows.map(({ icon: Icon, label, value, sub, href, missing }) => (
          <li key={label}>
            <Link
              href={href}
              className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 outline-none transition hover:bg-[#FAF8FF] focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#F4EBFF] text-[#7020D8]">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-[#64748B]">{label}</span>
                <span className={`block truncate font-semibold ${missing ? "text-[#7B19E6]" : "text-[#101B4D]"}`}>{value}</span>
                {sub && <span className="block truncate text-xs text-[#64748B]">{sub}</span>}
              </span>
              <ChevronRight size={18} className="shrink-0 text-[#667085]" aria-hidden="true" />
            </Link>
          </li>
        ))}
        {purpose && (
          <li className="py-3.5 text-sm">
            <span className="text-xs text-[#64748B]">Saving for </span>
            <span className="font-semibold text-[#101B4D]">{humanize(purpose)}</span>
          </li>
        )}
      </ul>
    </section>
  );
}

function ContributionList({ items, hasPlan }: { items: Contribution[]; hasPlan: boolean }) {
  return (
    <section aria-labelledby="recent-heading" className={`db-rise ${CARD}`}>
      <SectionHeader id="recent-heading" title="Recent contributions" href={ROUTES.contributions} linkLabel="View history" />

      {items.length === 0 ? (
        <div className="rounded-xl bg-[#F8F7FC] p-5">
          <p className="font-semibold text-[#101B4D]">No contributions yet</p>
          <p className="mt-1 text-sm text-[#475467]">
            {hasPlan ? "Your first contribution will show up here." : "Create your savings plan to start contributing."}
          </p>
          <Link
            href={hasPlan ? ROUTES.newContribution : ROUTES.planning}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-[#7B19E6] px-5 text-sm font-semibold text-white outline-none transition hover:bg-[#5A32A3] focus-visible:ring-4 focus-visible:ring-[#7B19E6]/30"
          >
            {hasPlan ? "Make first contribution" : "Create savings plan"}
          </Link>
        </div>
      ) : (
        <ul className="-my-1 divide-y divide-[#F0ECF7]">
          {items.map((c) => {
            const status = String(c.status);
            return (
              <li key={c.id}>
                <Link
                  href={contributionRoute(c.id)}
                  className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 outline-none transition hover:bg-[#FAF8FF] focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold tabular-nums text-[#101B4D]">{formatKES(c.amount)}</span>
                    <span className="block text-xs text-[#64748B]">
                      {formatDate(c.date, "Date unavailable")}
                      {txState(status) === "pending" ? " \u00b7 Awaiting confirmation" : ""}
                    </span>
                  </span>
                  <TxPill status={status} />
                  <ChevronRight size={18} className="shrink-0 text-[#667085]" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

interface DashboardHomeProps {
  data: DashboardSummary;
  fullName: string;
  /** Set to false if your dashboard layout already renders the sidebar and mobile tabs. */
  withNavigation?: boolean;
  /** Pass true when the dashboard request failed, so users are told the figures may be missing or stale. */
  loadError?: boolean;
}

export default function DashboardHome({ data, fullName, withNavigation = true, loadError = false }: DashboardHomeProps) {
  const today = useToday();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const { refresh, refreshing } = useRefresh();
  const pull = usePullToRefresh(refresh);

  const plan = data.plan;
  const progress = data.progress;
  const journey = data.journey;
  const preparation = data.preparation;
  const needs: Need[] = preparation?.needs ?? [];

  /* Savings figures: backend values first, simple fallbacks only when they are absent. */
  const target = toNumber(progress?.target_amount ?? plan?.target_amount);
  const saved = toNumber(progress?.current_balance ?? plan?.current_balance);
  const hasPlan = Boolean(plan) || target > 0;
  const rawPercent = progress?.progress_percentage ?? (target > 0 ? (saved / target) * 100 : 0);
  const percentage = Math.min(Math.max(toNumber(rawPercent), 0), 100);
  const goalReached = target > 0 && (percentage >= 100 || saved >= target);
  const remaining = goalReached ? 0 : toNumber(progress?.remaining_amount ?? Math.max(target - saved, 0));

  const targetDate = parseDate(plan?.target_date);
  const daysToTarget = today && targetDate ? daysBetween(today, targetDate) : null;

  /* Contributions: newest first. Only confirmed (completed) ones drive the next due date. */
  const sorted = [...(data.recent_contributions ?? [])].sort((a, b) => dateValue(b) - dateValue(a));
  const latest = sorted[0];
  const latestState = latest ? txState(String(latest.status)) : null;
  const hasPending = sorted.some((c) => txState(String(c.status)) === "pending");
  const lastCompleted = sorted.find((c) => txState(String(c.status)) === "completed");
  const nextDue = addPeriod(parseDate(lastCompleted?.date), plan?.contribution_frequency);
  const nextDueDiff = today && nextDue ? daysBetween(today, nextDue) : null;
  const showNext = hasPlan && !goalReached && toNumber(plan?.contribution_amount) > 0;

  const primary: Cta = !hasPlan
    ? { label: "Create savings plan", href: ROUTES.planning }
    : goalReached
      ? { label: "Review plan", href: ROUTES.plans }
      : sorted.length === 0 && saved === 0
        ? { label: "Make first contribution", href: ROUTES.newContribution }
        : { label: "Add contribution", href: ROUTES.newContribution };
  const secondary: Cta | null = hasPlan && !goalReached ? { label: "View plan", href: ROUTES.plans } : null;

  /* One recommended action. Contribution prompts live in the savings card, so they are not repeated here. */
  const completedNeeds = needs.filter((n) => String(n.status) === "completed").length;
  let nextAction: NextAction | null = null;
  if (hasPlan) {
    if (latest && (latestState === "failed" || latestState === "cancelled")) {
      nextAction = {
        tone: "alert",
        icon: AlertCircle,
        title: latestState === "failed" ? "Your last contribution didn\u2019t go through" : "Your last contribution was cancelled",
        body: `${formatKES(latest.amount)} on ${formatDate(latest.date, "an unknown date")} was not added to your savings.`,
        cta: { label: "View details", href: contributionRoute(latest.id) },
      };
    } else if (hasPending) {
      nextAction = {
        tone: "info",
        icon: Clock,
        title: "A contribution is awaiting confirmation",
        body: "Check its status before making another contribution.",
        cta: { label: "Check status", href: ROUTES.contributions },
      };
    } else if (!preparation?.hospital) {
      nextAction = {
        tone: "default",
        icon: Hospital,
        title: "Choose your preferred hospital",
        body: "Pick where you\u2019d like to deliver so your plan can reflect it.",
        cta: { label: "Choose a hospital", href: ROUTES.hospitals },
      };
    } else if (needs.length === 0) {
      nextAction = {
        tone: "default",
        icon: Target,
        title: "Plan your maternity costs",
        body: "Choose the care you want to prepare for and we\u2019ll estimate the costs.",
        cta: { label: "Plan your costs", href: ROUTES.planning },
      };
    } else if (completedNeeds < needs.length) {
      nextAction = {
        tone: "default",
        icon: Sparkles,
        title: "Continue preparing for maternity",
        body: `${completedNeeds} of ${needs.length} preparation items are ready.`,
        cta: { label: "View preparation", href: ROUTES.plans },
      };
    }
  }

  const greeting = today ? (today.getHours() < 12 ? "Good morning" : today.getHours() < 17 ? "Good afternoon" : "Good evening") : "Welcome back";
  const pulling = pull > 0;

  return (
    <div className="min-h-dvh touch-manipulation bg-[#F7F7FB] text-[#334155] [-webkit-tap-highlight-color:transparent]">
      <style>{`
        .db-noscroll { scrollbar-width: none; }
        .db-noscroll::-webkit-scrollbar { display: none; }
        @keyframes db-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes db-grow { from { width: 0; } }
        .db-rise { animation: db-rise .45s cubic-bezier(.2,.7,.2,1) both; }
        .db-grow { animation: db-grow .8s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .db-rise, .db-grow { animation: none; } }
      `}</style>

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#7B19E6] focus:shadow-lg"
      >
        Skip to main content
      </a>

      {withNavigation !== false && <Sidebar fullName={fullName} />}

      <div className="md:pl-[84px] xl:pl-[264px]">
        <MobileHeader greeting={greeting} fullName={fullName} />

        {!online && (
          <div role="status" className="flex items-center justify-center gap-2 bg-[#101B4D] px-4 py-2 text-center text-xs font-medium text-white">
            <WifiOff size={14} aria-hidden="true" /> You&rsquo;re offline. Some information may be out of date.
          </div>
        )}

        {(pulling || refreshing) && (
          <div
            className="pointer-events-none fixed inset-x-0 z-40 flex justify-center md:hidden"
            style={{ top: "calc(env(safe-area-inset-top) + 76px)" }}
          >
            <span
              className="grid size-10 place-items-center rounded-full bg-white text-[#7B19E6] shadow-lg ring-1 ring-[#E5E7EB]"
              style={{
                transform: `translateY(${refreshing ? 8 : Math.min(pull, 90) - 20}px) rotate(${pull * 4}deg)`,
                opacity: refreshing ? 1 : Math.min(pull / 40, 1),
              }}
            >
              <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
            </span>
          </div>
        )}
        <p role="status" className="sr-only">
          {refreshing ? "Refreshing dashboard" : ""}
        </p>

        <main
          id="main"
          style={{
            transform: pulling ? `translateY(${pull * 0.5}px)` : undefined,
            transition: pulling ? "none" : "transform 250ms ease",
          }}
          className="mx-auto w-full max-w-[1360px] px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 md:pb-12 md:pt-8 xl:px-10"
        >
          <h1 className="sr-only md:hidden">Dashboard</h1>
          <header className="mb-7 hidden items-center justify-between gap-4 md:flex">
            <h1 className="text-3xl font-bold tracking-[-0.035em] text-[#101B4D] xl:text-[2.35rem]">
              {greeting}, {getFirstName(fullName)}
            </h1>
            <Link
              href={ROUTES.reminders}
              aria-label="Reminders and notifications"
              className="grid size-11 place-items-center rounded-full border border-[#E8E7EF] bg-white text-[#101B4D] outline-none transition hover:bg-[#F6EEFF] focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
            >
              <Bell size={20} aria-hidden="true" />
            </Link>
          </header>

          {loadError && (
            <div role="alert" className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#FDA29B] bg-[#FEF3F2] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="mt-0.5 shrink-0 text-[#B42318]" aria-hidden="true" />
                <p className="text-sm text-[#101B4D]">
                  <span className="font-semibold">We couldn&rsquo;t load your latest figures.</span> What you see may be missing or out of date.
                </p>
              </div>
              <button
                type="button"
                onClick={refresh}
                disabled={refreshing}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#B42318]/50 bg-white px-5 text-sm font-semibold text-[#B42318] outline-none transition hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-[#B42318] disabled:opacity-60"
              >
                <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
                {refreshing ? "Trying again" : "Try again"}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-12 xl:items-start">
            {/* Left column on desktop */}
            <div className="contents xl:col-span-8 xl:flex xl:flex-col xl:gap-6">
              <div className="order-1 md:col-span-2">
                <SavingsOverview
                  hasPlan={hasPlan}
                  target={target}
                  saved={saved}
                  remaining={remaining}
                  percentage={percentage}
                  goalReached={goalReached}
                  status={progress?.status}
                  targetDate={targetDate}
                  daysToTarget={daysToTarget}
                  primary={primary}
                  secondary={secondary}
                  next={
                    showNext
                      ? { amount: toNumber(plan?.contribution_amount), frequency: plan?.contribution_frequency, due: nextDue, diff: nextDueDiff }
                      : null
                  }
                />
              </div>

              {nextAction && (
                <div className="order-2 md:col-span-2">
                  <NextActionCard action={nextAction} />
                </div>
              )}

              {/* Phones only: destinations that are not in the tab bar */}
              <nav aria-label="More" className="db-noscroll order-3 -mx-4 flex gap-2.5 overflow-x-auto px-4 md:hidden">
                {EXPLORE.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-[#E8E7EF] bg-white px-4 text-sm font-semibold text-[#101B4D] outline-none transition active:scale-95 focus-visible:ring-2 focus-visible:ring-[#7B19E6]"
                  >
                    <Icon size={17} className="text-[#7B19E6]" aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </nav>

              <div className="order-5 md:order-3 md:col-span-2">
                <PreparationTracker needs={needs} saved={saved} />
              </div>
            </div>

            {/* Right column on desktop */}
            <div className="contents xl:col-span-4 xl:flex xl:flex-col xl:gap-6">
              <div className="order-4 md:col-span-1">
                <JourneySummary journey={journey ?? undefined} />
              </div>
              <div className="order-6 md:order-5 md:col-span-1">
                <PlanDetails plan={plan ?? undefined} preparation={preparation ?? undefined} />
              </div>
              <div className="order-7 md:order-6 md:col-span-2 xl:col-span-1">
                <ContributionList items={sorted.slice(0, 3)} hasPlan={hasPlan} />
              </div>
            </div>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}