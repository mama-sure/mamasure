
import type { Metadata } from "next";

import { HeroPanel } from "@/components/signup/HeroPanel";
import { SignupForm } from "@/components/signup/SignupForm";

export const metadata: Metadata = {
  title: "Create your account | Mamasure",
  description:
    "Set up your account, then we’ll build your maternity savings plan.",
};

export default function SignupPage() {
  return (
    <main className="min-h-dvh bg-[#FBFAFB] lg:grid lg:grid-cols-[minmax(0,40%)_minmax(0,1fr)]">
      <HeroPanel />

      <section className="relative flex justify-center overflow-hidden lg:items-start lg:px-24 xl:px-32">
        {/* Decorative ring, desktop only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 -right-44 hidden size-[460px] rounded-full border-[80px] border-[#E4BCEB]/80 lg:block"
        />

        <SignupForm />
      </section>
    </main>
  );
}
