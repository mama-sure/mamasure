"use client";

import type { FC, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { className?: string };

const size = "size-5 lg:size-6";

export const CalendarIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

export const SeedlingIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M7 20h10" />
    <path d="M9 20v-7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v7" />
    <path d="M12 4v4M10 6h4M12 2v2" />
  </svg>
);

export const HeartPulseIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M21 12.79A9 9 0 1 1 9.21 3 7 7 0 0 0 12 21 7 7 0 0 0 21 12.79z" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2" />
  </svg>
);

export const BabyIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 5c-2.5 0-4.5 2-4.5 4.5S11 14 12 14s4.5-2 4.5-4.5S14.5 5 12 5z" />
    <path d="M12 14v7" />
    <path d="M8 18h8" />
    <path d="M8 22h8" />
    <circle cx="12" cy="9" r="2" />
  </svg>
);

export const ShieldIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export const CheckIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const SparklesIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2" />
    <path d="M12 12l-1.5 1.5M12 12l1.5 1.5M12 12l-1.5 -1.5M12 12l1.5 -1.5" />
  </svg>
);

export const CheckBadgeIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12l2 2 4-4" />
  </svg>
);

export const RadioSelectedIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" fill="currentColor" />
  </svg>
);

export const RadioUnselectedIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
  </svg>
);

export function getTrimesterIcon(name: string) {
  switch (name) {
    case "seedling":
      return SeedlingIcon;
    case "heart_pulse":
      return HeartPulseIcon;
    case "baby":
      return BabyIcon;
    default:
      return SeedlingIcon;
  }
}