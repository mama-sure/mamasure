"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowRight,
  Check,
  CheckCircle2,
  Hospital as HospitalIcon,
  MapPin,
  Search,
  ShieldCheck,
  Wallet,
  X,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";

import { useOnboardingDraft } from "@/store/onboarding";
import { OnboardingShell } from "@/components/feature/onboarding/OnboardingShell";
import { Button } from "@/components/ui";
import { hospitalsApi } from "@/lib/api/client";

type Hospital = {
  id: string;
  name: string;
  county: string;
  delivery_band_kes: [number, number];
};

type HospitalsResponse = {
  data?: Hospital[];
  hospitals?: Hospital[];
  results?: Hospital[];
};

function extractHospitals(
  response: HospitalsResponse | Hospital[],
): Hospital[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (Array.isArray(response.hospitals)) {
    return response.hospitals;
  }

  if (Array.isArray(response.results)) {
    return response.results;
  }

  return [];
}

export default function HospitalPage() {
  const router = useRouter();
  const { facilityId, set } = useOnboardingDraft();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Hospital[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(facilityId);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }

      requestId.current += 1;
    };
  }, []);

  const formatAmount = useCallback((amount: number) => {
    return `KES ${amount.toLocaleString("en-KE")}`;
  }, []);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    setError("");
    setSearched(false);

    if (timer.current) {
      clearTimeout(timer.current);
    }

    requestId.current += 1;
    const currentRequest = requestId.current;

    if (!value.trim()) {
      setResults([]);
      setLoading(false);
      setSearched(false);
      return;
    }

    setLoading(true);

    timer.current = setTimeout(async () => {
      try {
        const response = await hospitalsApi.search(value.trim());

        if (currentRequest !== requestId.current) return;

        const hospitals = extractHospitals(
          response as HospitalsResponse | Hospital[],
        );

        setResults(hospitals);
        setSearched(true);
      } catch (err) {
        if (currentRequest !== requestId.current) return;

        console.error("Hospital search failed:", err);

        setResults([]);
        setSearched(true);
        setError(
          "We couldn't load hospitals right now. Please check your connection and try again.",
        );
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    }, 350);
  }, []);

  const handleSelect = useCallback(
    (hospital: Hospital) => {
      setSelectedId(hospital.id);
      set({ facilityId: hospital.id });
    },
    [set],
  );

  const handleContinue = useCallback(() => {
    if (!selectedId) return;

    set({ facilityId: selectedId });
    router.push("/onboarding/strategy");
  }, [selectedId, router, set]);

  const handleSkip = useCallback(() => {
    setSelectedId(null);
    set({ facilityId: null });
    router.push("/onboarding/strategy");
  }, [router, set]);

  const clearSearch = useCallback(() => {
    handleSearch("");
  }, [handleSearch]);

  const hasQuery = query.trim().length > 0;

  return (
    <OnboardingShell
      currentStep="hospital"
      completedSteps={[
        "stage",
        "welcome",
        "trimester",
        "edd",
        "cover",
      ]}
      direction="forward"
      showBack
      onBack={() => router.push("/onboarding/cover")}
    >
      <section className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
          {/* Introduction */}
          <div className="mb-7 sm:mb-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEFF]">
              <HospitalIcon
                className="h-6 w-6 text-[#7B19E6]"
                strokeWidth={1.8}
              />
            </div>

            <p className="mb-2 text-[11px] font-bold uppercase tracking-[1.5px] text-[#7B19E6]">
              Your preferred care facility
            </p>

            <h1 className="max-w-xl text-balance text-[27px] font-bold leading-[1.18] tracking-[-0.8px] text-[#101B4D] sm:text-[34px] sm:leading-[1.2]">
              Have you chosen where you&apos;d like to receive care?
            </h1>

            <p className="mt-3 max-w-xl text-[14px] leading-6 text-[#64748B] sm:text-[15px] sm:leading-7">
              Choose a hospital you&apos;re comfortable with. We&apos;ll use
              your selection to help you plan for possible delivery
              expenses.
            </p>
          </div>

          {/* Search */}
          <div className="mb-5">
            <label
              htmlFor="hospital-search"
              className="mb-2 block text-[13px] font-semibold text-[#101B4D]"
            >
              Find a hospital
            </label>

            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#94A3B8]" />

              <input
                id="hospital-search"
                type="search"
                value={query}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Hospital name or county"
                autoComplete="off"
                aria-label="Search hospitals by name or county"
                aria-busy={loading}
                className="h-[54px] w-full rounded-[15px] border border-[#E5DFEC] bg-white pl-11 pr-11 text-[14px] text-[#101B4D] outline-none transition-all placeholder:text-[#A0A8B5] hover:border-[#CBB8E5] focus:border-[#7B19E6] focus:ring-4 focus:ring-[#7B19E6]/10"
              />

              {loading ? (
                <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#7B19E6]" />
              ) : hasQuery ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear hospital search"
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#F6EEFF] hover:text-[#7B19E6]"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <p className="mt-2 text-[11px] leading-5 text-[#94A3B8]">
              Search by hospital name or the county where it&apos;s located.
            </p>
          </div>

          {/* Selected facility confirmation */}
          {selectedId && (
            <div className="mb-5 flex items-start gap-3 rounded-[16px] border border-[#CFE9DB] bg-[#F3FBF6] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#16804A]">
                <CheckCircle2 className="h-[18px] w-[18px]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-bold text-[#12623D]">
                  Hospital selected
                </p>

                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  Your choice has been saved. You can change it by
                  selecting another hospital below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  set({ facilityId: null });
                }}
                aria-label="Remove selected hospital"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-white hover:text-[#BA1A1A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Search results heading */}
          {hasQuery && (
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-bold text-[#101B4D]">
                Search results
              </h2>

              {!loading && searched && results.length > 0 && (
                <span className="text-[11px] text-[#94A3B8]">
                  {results.length}{" "}
                  {results.length === 1 ? "hospital" : "hospitals"} found
                </span>
              )}
            </div>
          )}

          {/* Search loading state */}
          {loading && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-[16px] border border-[#E9E3F1] bg-white p-5"
            >
              <Loader2 className="h-5 w-5 animate-spin text-[#7B19E6]" />

              <div>
                <p className="text-[13px] font-semibold text-[#101B4D]">
                  Finding hospitals
                </p>

                <p className="mt-1 text-[11px] text-[#94A3B8]">
                  Searching our available facilities...
                </p>
              </div>
            </div>
          )}

          {/* Search error */}
          {!loading && error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-[16px] border border-[#F5C6DC] bg-[#FFF7FB] p-4"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A]" />

              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#101B4D]">
                  Search temporarily unavailable
                </p>

                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => handleSearch(query)}
                  className="mt-3 text-[12px] font-bold text-[#7B19E6] hover:underline"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {/* Empty results */}
          {!loading && !error && hasQuery && searched && results.length === 0 && (
            <div className="rounded-[18px] border border-[#E9E3F1] bg-white px-5 py-7 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEFF]">
                <Search className="h-5 w-5 text-[#7B19E6]" />
              </div>

              <h3 className="mt-4 text-[14px] font-bold text-[#101B4D]">
                No hospitals found
              </h3>

              <p className="mx-auto mt-2 max-w-xs text-[12px] leading-5 text-[#64748B]">
                We couldn&apos;t find a hospital matching &quot;{query}&quot;.
                Try another name or county.
              </p>

              <button
                type="button"
                onClick={clearSearch}
                className="mt-4 text-[12px] font-bold text-[#7B19E6] hover:underline"
              >
                Clear search
              </button>
            </div>
          )}

          {/* Hospital results */}
          {!loading && !error && results.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {results.map((hospital) => {
                const selected = selectedId === hospital.id;

                return (
                  <button
                    key={hospital.id}
                    type="button"
                    onClick={() => handleSelect(hospital)}
                    aria-pressed={selected}
                    className={[
                      "group flex min-w-0 flex-col rounded-[18px] border-2 p-4 text-left transition-all duration-200",
                      "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7B19E6]/15",
                      selected
                        ? "border-[#7B19E6] bg-[#FBF8FF] shadow-[0_8px_25px_-18px_rgba(123,25,230,0.5)]"
                        : "border-[#E9E3F1] bg-white hover:border-[#CBB8E5] hover:bg-[#FDFCFF]",
                    ].join(" ")}
                  >
                    <div className="flex w-full items-start gap-3">
                      <div
                        className={[
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                          selected
                            ? "bg-[#F0E5FF] text-[#7B19E6]"
                            : "bg-[#F6F4F9] text-[#64748B]",
                        ].join(" ")}
                      >
                        <HospitalIcon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-[13px] font-bold leading-5 text-[#101B4D] sm:text-[14px]">
                          {hospital.name.replace(" (sample)", "")}
                        </h3>

                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#64748B]">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{hospital.county}</span>
                        </div>
                      </div>

                      <div
                        className={[
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                          selected
                            ? "border-[#7B19E6] bg-[#7B19E6] text-white"
                            : "border-[#DCD6E7] bg-white text-transparent group-hover:border-[#B99BDA]",
                        ].join(" ")}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </div>
                    </div>

                    <div className="mt-4 w-full border-t border-[#EEE9F3] pt-3">
                      <div className="flex items-center gap-2">
                        <Wallet className="h-3.5 w-3.5 shrink-0 text-[#7B19E6]" />

                        <span className="text-[10px] font-semibold uppercase tracking-[0.7px] text-[#94A3B8]">
                          Estimated delivery cost
                        </span>
                      </div>

                      <p className="mt-1.5 text-[14px] font-bold text-[#101B4D]">
                        {formatAmount(hospital.delivery_band_kes[0])}
                        <span className="mx-1.5 font-normal text-[#94A3B8]">
                          –
                        </span>
                        {formatAmount(hospital.delivery_band_kes[1])}
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-[#94A3B8]">
                        Estimated range, not a confirmed quotation.
                      </p>
                    </div>

                    {selected && (
                      <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-[#7B19E6]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Selected
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Initial state */}
          {!hasQuery && (
            <div className="rounded-[20px] border border-[#E9E3F1] bg-[#FBFAFD] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7B19E6]">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-[13px] font-bold text-[#101B4D]">
                    Choose with confidence
                  </h2>

                  <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                    Compare the estimated delivery costs of available
                    hospitals before choosing where you&apos;d prefer to
                    receive care.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E9E3F1] pt-4 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7B19E6]" />

                  <p className="text-[11px] leading-5 text-[#64748B]">
                    Search hospitals by location.
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-[#7B19E6]" />

                  <p className="text-[11px] leading-5 text-[#64748B]">
                    Compare estimated delivery costs.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Reassurance */}
          <div className="mt-5 flex items-start gap-2.5 px-1">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />

            <p className="text-[11px] leading-5 text-[#94A3B8]">
              Hospital costs are estimates and may vary depending on
              your care needs, delivery method and facility charges.
              You can change your preferred hospital later.
            </p>
          </div>

          {/* Bottom actions */}
          <div className="mt-auto border-t border-[#F0EDF4] pt-5 sm:pt-6">
            <div className="flex flex-col gap-3">
              <Button
                type="button"
                onClick={handleContinue}
                disabled={!selectedId}
                className="flex min-h-[54px] w-full items-center justify-center gap-2"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleSkip}
                className="min-h-[50px] w-full"
              >
                I&apos;ll choose a hospital later
              </Button>
            </div>

            <p className="mt-3 text-center text-[11px] leading-5 text-[#94A3B8]">
              You can update your hospital preference as your plans change.
            </p>
          </div>
        </div>
      </section>
    </OnboardingShell>
  );
}