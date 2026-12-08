const STEPS = ["Plan", "Prepare", "Protect"] as const;

export function StepIndicator({ current = 0 }: { current?: 0 | 1 | 2 }) {
  return (
    <ol className="grid grid-cols-3 gap-3 lg:gap-10" aria-label="Sign-up progress">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} className="text-center">
          <span
            className={`block h-1 rounded-full ${i <= current ? "bg-[#A816C6]" : "bg-[#E6C3EE]"}`}
          />
          <span
            className={`mt-2 block text-xs lg:text-sm ${i === current ? "font-medium text-neutral-900" : "text-neutral-600"}`}
          >
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}