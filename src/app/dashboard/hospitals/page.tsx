import Link from "next/link";
import { Hospital, MapPin } from "lucide-react";

const HOSPITALS = [
  {
    id: "hospital_1",
    name: "Nairobi Women's Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 1",
    partner: true,
    rating: 4.8,
    services: ["Antenatal Care", "Delivery", "Postnatal Care"],
  },
  {
    id: "hospital_2",
    name: "Aga Khan University Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 1",
    partner: true,
    rating: 4.9,
    services: ["Antenatal Care", "Delivery", "Hospital Stay"],
  },
  {
    id: "hospital_3",
    name: "MP Shah Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 2",
    partner: true,
    rating: 4.6,
    services: ["Antenatal Care", "Delivery"],
  },
  {
    id: "hospital_4",
    name: "Mater Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 2",
    partner: true,
    rating: 4.7,
    services: ["Postnatal Care", "Delivery"],
  },
  {
    id: "hospital_5",
    name: "Kenyatta National Hospital",
    location: "Nairobi, Kenya",
    tier: "Tier 3",
    partner: true,
    rating: 4.3,
    services: ["Antenatal Care", "Delivery", "Postnatal Care"],
  },
];

export default function HospitalsPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFD] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "#F1EEF9", color: "#7B19E6" }}>
                <Hospital size={21} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "#7B19E6" }}>
                  MamaSure
                </p>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "#101B4D" }}>
                  Find Hospital
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 sm:text-base" style={{ color: "#64748B" }}>
              Choose from trusted partner facilities for your maternity care.
            </p>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOSPITALS.map((hospital) => {
            const badgeClass = hospital.partner ? "bg-[#ECFDF3] text-[#16A36A]" : "bg-[#EAECF0] text-[#64748B]";
            const badgeText = hospital.partner ? "Partner" : "Standard";
            return (
              <Link
                key={hospital.id}
                href="/dashboard/hospitals/[id]"
                className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm transition hover:border-[#D7C9F2]"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${badgeClass}`}>
                    {badgeText}
                  </span>
                  <span className="text-xs font-semibold text-[#101B4D]">Tier {hospital.tier}</span>
                </div>
                <h2 className="text-lg font-bold text-[#101B4D]">{hospital.name}</h2>
                <div className="flex items-center gap-2 text-xs text-[#64748B] mb-3">
                  <MapPin size={12} />
                  <span>{hospital.location}</span>
                </div>
                <div className="flex items-center gap-1 mb-3">
                  <span className="text-sm font-bold text-[#101B4D]">{hospital.rating}</span>
                </div>
                <div className="flex gap-2 mb-4">
                  {hospital.services.map((service) => (
                    <span key={service} className="px-2 py-1 rounded bg-[#F6EEFF] text-[#7B19E6] text-[10px] font-semibold">
                      {service}
                    </span>
                  ))}
                </div>
                <button className="w-full rounded-xl bg-[#7B19E6] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#5A32A3]">
                  Select Hospital
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}