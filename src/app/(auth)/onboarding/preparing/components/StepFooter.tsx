type Props = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  hint?: string;
  error?: string;
};

/** Pinned to the bottom on phones (safe-area aware), inline on desktop. */
export function StepFooter({ label, onClick, disabled, loading, hint, error }: Props) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#FBFAFB] via-[#FBFAFB]/95 to-transparent px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-8 lg:static lg:mt-10 lg:bg-none lg:p-0">
      <div className="mx-auto max-w-[560px]">
        {error && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {hint && <p className="mb-2 text-center text-xs text-neutral-600">{hint}</p>}
        <button
          type="button"
          onClick={onClick}
          disabled={disabled || loading}
          className="mx-auto flex h-[52px] w-full max-w-[300px] items-center justify-center gap-2 rounded-full bg-[#A816C6] text-base font-semibold text-white outline-none transition hover:bg-[#8F11AB] focus-visible:ring-4 focus-visible:ring-[#A816C6]/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#D9B8E2]"
        >
          {loading ? (
            <>
              <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Saving…
            </>
          ) : (
            label
          )}
        </button>
      </div>
    </div>
  );
}