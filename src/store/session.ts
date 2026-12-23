// src/store/session.ts — Minimal session state for UI (no zustand)
export const useSession = () => ({
  isAuthenticated: () => {
    if (typeof window === "undefined") return false;
    return !!(
      localStorage.getItem("mamasure_access") ||
      document.cookie.includes("ms_auth=1")
    );
  },
  setAuthenticated: () => {},
});
