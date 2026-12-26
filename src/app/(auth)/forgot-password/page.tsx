"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { authApi } from "@/lib/api";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const BANK_CLAIM = process.env.NEXT_PUBLIC_TRUST_BANK_CLAIM_ENABLED !== "false";
const TRUST = BANK_CLAIM
  ? { icon: "🏦", title: "Your money is held by a licensed bank.", body: "Mama Sure is not a bank." }
  : { icon: "🔒", title: "Your savings are handled under the terms we publish before payments begin.", body: "" };

const LEGAL = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Contact Us", href: "/contact" },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const toLocal = (raw: string) => {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("254")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d.slice(0, 9);
};
const fmtPhone = (d: string) => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join(" ");

const rules = {
  phone: (d: string) => (/^[71]\d{8}$/.test(d) ? null : "Use a Safaricom or Airtel number, like 0712 345 678."),
};

function cx(...p: Array<string | false | null | undefined>) {
  return p.filter(Boolean).join(" ");
}

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--purple)]";

function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/logo.png"
        alt=""
        width={size}
        height={Math.round(size * 0.94)}
        priority
        className="mix-blend-multiply"
      />
      <span className="text-[19px] font-bold text-[var(--navy)]">
        Mama<span className="text-[var(--pink)]">sure</span>
      </span>
    </span>
  );
}

function Field(
  props: {
    id: string;
    label: ReactNode;
    error?: string;
    prefix?: ReactNode;
    suffix?: ReactNode;
    inputRef?: Ref<HTMLInputElement>;
  } & Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "suffix">,
) {
  const { id, label, error, prefix, suffix, inputRef, ...input } = props;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12.5px] font-medium text-[var(--navy)]">
        {label}
      </label>
      <div
        className={cx(
          "flex h-[50px] items-center gap-2 rounded-[14px] border-[1.5px] bg-white px-3.5 transition-[border-color,box-shadow] duration-200",
          error
            ? "ms-shake border-[var(--err)]"
            : "border-[var(--line)] focus-within:border-[var(--purple)] focus-within:shadow-[0_0_0_4px_rgba(123,25,230,.12)]",
        )}
      >
        {prefix}
        <input
          ref={inputRef}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[var(--navy)] outline-none placeholder:font-normal placeholder:text-[var(--muted)]"
          {...input}
        />
        {suffix}
      </div>
      <p id={`${id}-err`} aria-live="polite" className="mt-1 min-h-[18px] text-[12px] text-[var(--err)]">
        {error}
      </p>
    </div>
  );
}

function friendlyError(err: unknown): string {
  const offline = "Check your mobile data or Wi-Fi, then try again.";
  if (typeof navigator !== "undefined" && !navigator.onLine) return offline;
  if (err instanceof TypeError) return offline;
  const msg = err instanceof Error ? err.message : "";
  const status = /^HTTP (\d{3})$/.exec(msg)?.[1];
  if (status === "429") return "Too many attempts. Wait a moment, then try again.";
  if (status && Number(status) >= 500) return "Something went wrong on our side. Please try again in a moment.";
  if (msg && !status && msg.length < 140) return msg;
  return "We couldn't send the code. Please try again.";
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ForgotPasswordPage() {
  const router = useRouter();
  const phoneRef = useRef<HTMLInputElement>(null);
  const [v, setV] = useState({ phone: "" }); // phone = 9 local digits
  const [touched, setTouched] = useState({ phone: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) phoneRef.current?.focus();
  }, []);

  const errs = { phone: rules.phone(v.phone) };
  const fieldsOk = Object.values(errs).every((e) => e === null);
  const valid = fieldsOk;
  const shown = (f: "phone") => (touched[f] ? (errs[f] ?? undefined) : undefined);
  const blur = (f: "phone") => () => setTouched((t) => ({ ...t, [f]: true }));
  const set = (f: "phone", val: string) => {
    setV((p) => ({ ...p, [f]: val }));
    setError("");
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!valid || loading) return;
    setLoading(true);
    setError("");
    const phone = `+254${v.phone}`;
    try {
      await authApi.forgotPassword(phone);
      try {
        localStorage.setItem("mamasure_phone", phone);
        localStorage.setItem("mamasure_purpose", "PASSWORD_RESET");
      } catch {
        /* storage blocked */
      }
      router.push("/verify");
    } catch (err: unknown) {
      navigator.vibrate?.([30, 40, 30]);
      setError(friendlyError(err));
      setLoading(false);
    }
  }

  return (
    <div className="ms min-h-[100dvh] bg-white text-[14.5px] leading-[1.45] text-[var(--text)] lg:grid lg:grid-cols-12 lg:text-[16px]">
      <style>{`
        .ms{--purple:#7B19E6;--pink:#E92B86;--navy:#101B4D;--blush:#FFF0F7;--text:#334155;--muted:#64748B;--line:#E5E7EB;--err:#BA1A1A;--ok:#16A36A;
          color-scheme:light;-webkit-tap-highlight-color:transparent}
      `}</style>

      <aside className="hidden overflow-y-auto bg-[linear-gradient(160deg,#F6EEFF,#FFF0F7)] lg:sticky lg:top-0 lg:col-span-5 lg:flex lg:h-[100dvh] lg:flex-col lg:justify-between lg:gap-8 lg:self-start lg:p-12 xl:p-14">
        <Link href="/" aria-label="Mama Sure home" className={cx("w-fit rounded-lg", focusRing)}>
          <Logo size={44} />
        </Link>
        <div>
          <p className="text-[40px] font-bold leading-[1.12] tracking-[-0.5px] text-[var(--navy)] xl:text-[44px]">
            Plan.<br />Prepare.<br />Protect.
          </p>
          <p className="mt-4 text-[15px]">Financial planning for maternal health.</p>
        </div>
        <div
          aria-hidden="true"
          className="relative hidden h-[170px] overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#F6EEFF,#FFD6E8)] [@media(min-height:820px)]:block"
        >
          <span className="absolute -bottom-12 -right-6 h-40 w-40 rounded-full bg-[var(--pink)] opacity-[.12]" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="ms-float">
              <Image src="/logo.png" alt="" width={120} height={112} className="mix-blend-multiply" />
            </div>
          </div>
          <span className="ms-float absolute left-[12%] top-[60%] text-2xl">💜</span>
          <span className="ms-float absolute right-[12%] top-[18%] text-[22px]">🌸</span>
        </div>
        <div className="flex gap-3 rounded-[18px] bg-white/80 p-4 text-[13px]">
          <span aria-hidden="true" className="text-xl">{TRUST.icon}</span>
          <p>
            <strong className="font-semibold text-[var(--navy)]">{TRUST.title}</strong>
            {TRUST.body && <br />}
            {TRUST.body}
          </p>
        </div>
      </aside>

      <div className="flex min-h-[100dvh] flex-col lg:col-span-7">
        <header className="px-[22px] pb-1 pt-[max(16px,env(safe-area-inset-top))] lg:hidden">
          <Link href="/" aria-label="Mama Sure home" className={cx("inline-flex rounded-lg", focusRing)}>
            <Logo size={38} />
          </Link>
        </header>

        <div className="flex flex-1 flex-col px-[22px] pb-4 pt-5 lg:items-center lg:justify-center lg:px-8 lg:py-10">
          <div className="w-full max-w-[480px] lg:rounded-[28px] lg:border lg:border-[var(--line)] lg:p-10 lg:shadow-[0_24px_60px_-34px_rgba(27,18,51,.3)]">
            <h1 className="text-[24px] font-bold leading-[1.22] tracking-[-0.3px] text-[var(--navy)] [text-wrap:balance]">
              Reset your password
            </h1>
            <p className="mb-6 mt-1.5 text-[14px] text-[var(--muted)]">Enter your phone number and we’ll send you a code to reset your password.</p>

            <form onSubmit={onSubmit} noValidate>
              <Field
                id="fp-phone"
                label={<>Phone<span className="sr-only"> number, Kenya +254</span></>}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                enterKeyHint="done"
                placeholder="712 345 678"
                required
                value={fmtPhone(v.phone)}
                onChange={(e) => set("phone", toLocal(e.target.value))}
                onBlur={blur("phone")}
                error={shown("phone")}
                prefix={<span aria-hidden="true" className="flex h-6 items-center gap-1.5 border-r-[1.5px] border-[var(--line)] pr-2.5 font-semibold text-[var(--muted)]"><span>🇰🇪</span>+254</span>}
              />

              <div className="mt-6">
                {error && (
                  <div role="alert" className="mb-3 rounded-[14px] border border-[#F5C6DC] bg-[var(--blush)] px-3.5 py-3 text-[13px] text-[var(--err)]">
                    {error}
                  </div>
                )}
                <button type="submit" disabled={!valid || loading} aria-busy={loading || undefined} className={cx(
                  "h-[52px] w-full rounded-[26px] bg-[var(--purple)] text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(123,25,230,.8)] transition-[transform,opacity] duration-150 ease-[cubic-bezier(.2,.9,.3,1.2)] active:scale-[.96]",
                  focusRing,
                  !valid && !loading && "pointer-events-none opacity-[.38] shadow-none",
                  loading && "pointer-events-none",
                )}>
                  {loading ? "Sending code…" : "Send code"}
                </button>
              </div>

              <p className="mt-4 text-center text-[13px] text-[var(--muted)]">
                Remember your password?{" "}
                <Link href="/login" className={cx("inline-flex min-h-11 items-center rounded-lg px-1 font-semibold text-[var(--purple)] hover:underline", focusRing)}>
                  Log in
                </Link>
              </p>
            </form>
          </div>
        </div>

        <footer className="px-[22px] pb-[max(16px,env(safe-area-inset-bottom))] pt-2 text-center text-[12px] text-[var(--muted)]">
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center justify-center">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={cx("inline-flex min-h-11 items-center rounded-lg px-2.5 font-medium hover:text-[var(--purple)] hover:underline", focusRing)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p>© {new Date().getFullYear()} Mama Sure. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
