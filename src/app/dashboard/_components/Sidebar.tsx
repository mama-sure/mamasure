"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, GraduationCap, Heart, Home, Hospital, PiggyBank, Route, User, Wallet } from "lucide-react";

export const DASHBOARD_ROUTES = {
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

export const DASHBOARD_NAV: { href: string; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { href: DASHBOARD_ROUTES.home, label: "Home", icon: Home },
  { href: DASHBOARD_ROUTES.plans, label: "Savings", icon: PiggyBank },
  { href: DASHBOARD_ROUTES.contributions, label: "Contributions", icon: Wallet },
  { href: DASHBOARD_ROUTES.journey, label: "Journey", icon: Route },
  { href: DASHBOARD_ROUTES.hospitals, label: "Hospitals", icon: Hospital },
  { href: DASHBOARD_ROUTES.reminders, label: "Reminders", icon: CalendarDays },
  { href: DASHBOARD_ROUTES.education, label: "Learn", icon: GraduationCap },
  { href: DASHBOARD_ROUTES.profile, label: "Profile", icon: User },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== DASHBOARD_ROUTES.home && pathname.startsWith(href));
}

export function DashboardSidebar({ fullName }: { fullName: string }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col border-r border-[#E8E7EF] bg-white/95 px-3 py-5 shadow-[4px_0_24px_rgba(16,27,77,0.025)] backdrop-blur-xl md:flex xl:w-[264px] xl:px-4">
      <Link
        href={DASHBOARD_ROUTES.home}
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
        {DASHBOARD_NAV.map(({ href, label, icon: Icon }) => {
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
        href={DASHBOARD_ROUTES.profile}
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