"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "How It Works", href: "/#how-it-works" },
  { label: "FAQs", href: "/#faqs" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
];

const WAITLIST_URL = "https://surveymars.com/q/NCVBi4nlK";

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [pathname, setPathname] = useState("/");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Get initial pathname from window to avoid hydration mismatch
    if (typeof window !== "undefined") {
      setPathname(window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const handleRouteChange = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handleRouteChange);
    return () => window.removeEventListener("popstate", handleRouteChange);
  }, [isClient]);

  // Hash links (/#faqs) can't be detected via pathname, so only page routes get an active state
  const isActive = (href: string) =>
    isClient && !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-purple-100/70 bg-white/80 backdrop-blur-xl">
      {/* Height is what covers the black gap. Adjust h-20 / md:h-24 to fit. */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        {/* Logo + name */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 md:gap-3"
          aria-label="MamaSure home"
        >
          <Image
            src="/logo.png"
            alt=""
            width={64}
            height={64}
            priority
            className="h-12 w-auto md:h-14"
          />
          <span className="bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent md:text-2xl">
            Mama sure
          </span>
        </Link>

        {/* Nav links (desktop) */}
        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white/70 p-1.5 shadow-sm md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 ${
                isActive(link.href)
                  ? "bg-purple-100 text-purple-700"
                  : "text-slate-600 hover:bg-purple-50 hover:text-purple-700"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA (desktop) */}
        <a
          href={WAITLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group hidden items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple-500/30 md:inline-flex"
        >
          Join Waitlist
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </a>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-purple-100/70 bg-white/95 px-4 pb-6 pt-4 shadow-xl backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-purple-100 text-purple-700"
                    : "text-slate-700 hover:bg-purple-50 hover:text-purple-700"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <a
            href={WAITLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="mt-4 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/25"
          >
            Join Waitlist
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      )}
    </header>
  );
}