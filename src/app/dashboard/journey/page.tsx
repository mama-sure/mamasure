import Link from "next/link";
import { Heart, Calendar, Target, ShieldCheck, PiggyBank, GraduationCap } from "lucide-react";

export default function JourneyPage() {
  const journey = {
    stage: "Preparing for pregnancy",
    week: 0,
    totalWeeks: 40,
    trimester: "Not started",
    expectedDelivery: "Not set",
    tryingTimeline: "6 to 12 months",
  };

  const milestones = [
    { title: "First Antenatal Visit", date: "TBD", status: "upcoming", icon: <Calendar size={18} /> },
    { title: "Ultrasound Scan", date: "TBD", status: "upcoming", icon: <Target size={18} /> },
    { title: "Hospital Selection", date: "TBD", status: "upcoming", icon: <ShieldCheck size={18} /> },
    { title: "Delivery Preparation", date: "TBD", status: "upcoming", icon: <PiggyBank size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-[#FCFCFD] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "#F6EEFF", color: "#7B19E6" }}>
                <Heart size={21} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "#7B19E6" }}>
                  MamaSure
                </p>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "#101B4D" }}>
                  My Journey
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 sm:text-base" style={{ color: "#64748B" }}>
              Track your pregnancy progress and upcoming milestones.
            </p>
          </div>
        </header>

        <section className="mb-8">
          <div className="rounded-2xl border border-[#EAECF0] bg-[#EEE8FC] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-[#64748B]">Current Stage</p>
                <h2 className="mt-1 text-2xl font-bold text-[#101B4D]">{journey.stage}</h2>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#101B4D]">{journey.week}</div>
                <div className="text-xs text-[#64748B]">Week of {journey.totalWeeks}</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-[#101B4D]">{journey.trimester}</div>
                <div className="text-xs text-[#64748B]">Trimester</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-semibold text-[#101B4D]">{journey.tryingTimeline}</div>
                <div className="text-xs text-[#64748B]">Trying Timeline</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-semibold text-[#101B4D]">{journey.expectedDelivery}</div>
                <div className="text-xs text-[#64748B]">Due Date</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-lg font-bold text-[#101B4D] mb-6">Upcoming Milestones</h2>
          <div className="space-y-4">
            {milestones.map((m, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl border border-[#EAECF0] bg-white shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F6EEFF] text-[#7B19E6]">
                  {m.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#101B4D]">{m.title}</p>
                  <p className="text-xs text-[#64748B]">{m.date}</p>
                </div>
                <span className="text-[10px] font-semibold rounded-full px-2.5 py-1 bg-[#FFF0F7] text-[#E92B86]">
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#101B4D] mb-6">Journey Actions</h2>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <Link
              href="/dashboard/planning"
              className="flex items-center gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 transition hover:border-[#D7C9F2]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <GraduationCap size={20} />
              </div>
              <p className="text-sm font-semibold text-[#101B4D]">Update Plan</p>
            </Link>
            <Link
              href="/dashboard/contributions/new"
              className="flex items-center gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 transition hover:border-[#D7C9F2]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <PiggyBank size={20} />
              </div>
              <p className="text-sm font-semibold text-[#101B4D]">Add Contribution</p>
            </Link>
            <Link
              href="/dashboard/hospitals"
              className="flex items-center gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 transition hover:border-[#D7C9F2]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <ShieldCheck size={20} />
              </div>
              <p className="text-sm font-semibold text-[#101B4D]">Find Hospital</p>
            </Link>
            <Link
              href="/dashboard/reminders"
              className="flex items-center gap-3 rounded-xl border border-[#EAECF0] bg-white p-4 transition hover:border-[#D7C9F2]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <Calendar size={20} />
              </div>
              <p className="text-sm font-semibold text-[#101B4D]">Set Reminders</p>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}