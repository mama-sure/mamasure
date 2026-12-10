"use client";

import PublicNavbar from "@/components/layout/PublicNavbar";
import Hero from "@/components/hero/Hero";
import ProblemSection from "@/components/problem/ProblemSection";
import HowItWorks from "@/components/how-it-works/HowItWorks";
import FeaturesSection from "@/components/features/FeaturesSection";
import FAQSection from "@/components/faq/FAQSection";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <PublicNavbar />
      <Hero />
      <ProblemSection />
      <HowItWorks />
      <FeaturesSection />
      <FAQSection />
      <Footer />
    </>
  );
}