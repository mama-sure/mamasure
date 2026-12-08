import type { InputHTMLAttributes, ReactNode } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  id: string;
  label: string;
  /** Icon, or text such as "+254", shown in the left cell. */
  leading: ReactNode;
  trailing?: ReactNode;
  error?: string;
};

export function FormField({ id, label, leading, trailing, error, className, ...input }: Props) {
  const errId = `${id}-error`;
  return (
    <div data-reveal data-field={id} className="opacity-0 motion-reduce:opacity-100">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-800 lg:text-[13px]">
        {label}
      </label>
      <div
        className={[
          "flex h-[52px] overflow-hidden rounded-full border bg-white transition-shadow",
          "focus-within:ring-2 focus-within:ring-[#A816C6]/40",
          error ? "border-red-500" : "border-neutral-400",
        ].join(" ")}
      >
        <div className="flex w-[72px] shrink-0 items-center justify-center border-r border-neutral-400 text-sm font-medium text-neutral-900 lg:w-[76px]">
          {leading}
        </div>
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          className={`min-w-0 flex-1 bg-transparent px-4 text-base text-black outline-none placeholder:text-black ${className ?? ""}`}
          {...input}
        />
        {trailing}
      </div>
      {error && (
        <p id={errId} role="alert" className="mt-1.5 px-4 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}