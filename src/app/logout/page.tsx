"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearTokens } from "@/lib/api";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    try {
      // Clear authentication tokens and the ms_auth cookie.
      clearTokens();

      // Clear any pending authentication or verification data.
      window.localStorage.removeItem("mamasure_phone");
      window.localStorage.removeItem("mamasure_purpose");
      window.localStorage.removeItem("mamasure_register_data");
      window.localStorage.removeItem("mamasure_login_data");
    } finally {
      router.replace("/login");
    }
  }, [router]);

  return (
    <main
      className="
        flex min-h-[100dvh] items-center
        justify-center bg-[#F6EEFF] px-5
      "
    >
      <div className="text-center">
        <div
          role="status"
          aria-label="Signing out"
          className="
            mx-auto h-9 w-9 animate-spin
            rounded-full border-[3px]
            border-[#7B19E6]/20
            border-t-[#7B19E6]
            motion-reduce:animate-none
          "
        />

        <p className="mt-4 text-sm font-medium text-[#101B4D]">
          Signing you out...
        </p>
      </div>
    </main>
  );
}