import { Glyph, type IconName } from "./icons";

type Props = {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  icon: IconName;
  title: string;
  description?: string;
  disabled?: boolean;
};

/** Selectable card. A real (visually hidden) input gives keyboard + screen-reader support. */
export function OptionCard({ type, name, checked, onChange, icon, title, description, disabled }: Props) {
  return (
    <label data-reveal className="relative block cursor-pointer">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="peer sr-only"
      />
      <span
        className={`flex min-h-[64px] items-center gap-4 rounded-2xl border px-4 py-3 transition-all duration-200 active:scale-[0.99] peer-focus-visible:ring-4 peer-focus-visible:ring-[#A816C6]/25 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 ${
          checked
            ? "border-[#D7A5E4] bg-[#F5DFF8] shadow-[0_10px_28px_-16px_rgba(168,22,198,0.6)]"
            : "border-neutral-300 bg-white hover:border-[#D9A8E6] hover:bg-[#FDFAFE]"
        }`}
      >
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-full transition-all duration-200 ${
            checked ? "bg-white text-[#A816C6] ring-2 ring-[#A816C6]" : "text-[#7A6A82]"
          }`}
        >
          <Glyph name={icon} className="size-6" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold leading-snug text-black">{title}</span>
          {description && (
            <span className="mt-0.5 block text-sm leading-snug text-neutral-600">{description}</span>
          )}
        </span>

        {type === "radio" ? (
          <span
            className={`size-6 shrink-0 rounded-full border-2 transition-all duration-200 ${
              checked ? "border-[#A816C6] bg-[#A816C6] ring-4 ring-[#A816C6]/15" : "border-neutral-300 bg-white"
            }`}
          />
        ) : (
          <span
            className={`grid size-6 shrink-0 place-items-center rounded-md border-2 transition-colors duration-200 ${
              checked ? "border-[#A816C6] bg-[#A816C6] text-white" : "border-neutral-300 bg-white"
            }`}
          >
            {checked && <Glyph name="check" strokeWidth={3} className="size-3.5" />}
          </span>
        )}
      </span>
    </label>
  );
}