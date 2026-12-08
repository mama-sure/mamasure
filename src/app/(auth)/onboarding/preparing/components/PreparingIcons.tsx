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

export const StethoscopeIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2a4 4 0 0 0-4 4 10 10 0 0 0 1.67 7.05" />
    <path d="M8 14a4 4 0 1 1 8 0 10 10 0 0 1-1.67 7.05" />
    <path d="M12 18h.01" />
    <path d="M16 6h.01" />
    <path d="M8 6h.01" />
  </svg>
);

export const DeliveryIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 3v18" />
    <path d="M4 12h16" />
    <ellipse cx="12" cy="12" rx="8" ry="5" />
    <path d="M8 16c0-2 2-3 4-3s4 1 4 3" />
  </svg>
);

export const HospitalIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2v20" />
    <rect x="2" y="6" width="20" height="14" rx="2" />
    <path d="M6 10h16" />
    <path d="M10 6v4" />
    <path d="M14 6v4" />
  </svg>
);

export const MotherBabyIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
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

export const ShieldCheckIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const ShieldAlertIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

export const ShieldQuestionIcon: FC<IconProps> = ({ className, ...props }) => (
  <svg
    className={`${size} ${className ?? ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </svg>
);

export const InfoIcon: FC<IconProps> = ({ className, ...props }) => (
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
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
);

export const SwapIcon: FC<IconProps> = ({ className, ...props }) => (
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
    <path d="M7 16l-4-4 4-4M5 12h14M17 8l4-4-4-4M19 12H5" />
  </svg>
);

export const PlusIcon: FC<IconProps> = ({ className, ...props }) => (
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
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const AlertCircleIcon: FC<IconProps> = ({ className, ...props }) => (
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
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

export const MoreIcon: FC<IconProps> = ({ className, ...props }) => (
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
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

export const TargetIcon: FC<IconProps> = ({ className, ...props }) => (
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
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

export const CalendarIcon2: FC<IconProps> = ({ className, ...props }) => (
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

export function getServiceIcon(name: string) {
  switch (name) {
    case "stethoscope":
      return StethoscopeIcon;
    case "delivery":
      return DeliveryIcon;
    case "hospital":
      return HospitalIcon;
    case "mother_baby":
      return MotherBabyIcon;
    default:
      return StethoscopeIcon;
  }
}

export function getHealthCoverIcon(name: string) {
  switch (name) {
    case "shield_check":
      return ShieldCheckIcon;
    case "shield_alert":
      return ShieldAlertIcon;
    case "shield_question":
      return ShieldQuestionIcon;
    default:
      return ShieldCheckIcon;
  }
}

export function getSavingPurposeIcon(name: string) {
  switch (name) {
    case "swap":
      return SwapIcon;
    case "plus":
      return PlusIcon;
    case "alert_circle":
      return AlertCircleIcon;
    case "more":
      return MoreIcon;
    default:
      return SwapIcon;
  }
}

export function getStrategyIcon(name: string) {
  switch (name) {
    case "target":
      return TargetIcon;
    case "calendar":
      return CalendarIcon2;
    default:
      return TargetIcon;
  }
}