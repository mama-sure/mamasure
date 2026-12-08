import Link from "next/link";
import type { ReactNode } from "react";
import { Calendar, Clock, Target, Heart } from "lucide-react";

const REMINDERS = [
  {
    id: "rem_1",
    title: "Antenatal Check-up",
    date: "2026-11-05",
    time: "10:00 AM",
    type: "appointment",
    status: "upcoming",
  },
  {
    id: "rem_2",
    title: "Weekly Contribution",
    date: "2026-11-07",
    time: "9:00 AM",
    type: "contribution",
    status: "upcoming",
  },
  {
    id: "rem_3",
    title: "Prenatal Vitamin",
    date: "Daily",
    time: "8:00 AM",
    type: "medication",
    status: "active",
  },
  {
    id: "rem_4",
    title: "Ultrasound Scan",
    date: "2026-11-12",
    time: "2:30 PM",
    type: "appointment",
    status: "upcoming",
  },
];

const TYPE_CONFIG: Record<string, { icon: ReactNode; bg: string; text: string; statusColor: Record<string, string> }> = {
  appointment: {
    icon: <Calendar size={20} />,
    bg: "#FFF0F7",
    text: "#E92B86",
    statusColor: { upcoming: "bg-[#FFF0F7] text-[#E92B86]", active: "bg-[#ECFDF3] text-[#16A36A]" },
  },
  contribution: {
    icon: <Target size={20} />,
    bg: "#F6EEFF",
    text: "#7B19E6",
    statusColor: { upcoming: "bg-[#FFF0F7] text-[#E92B86]", active: "bg-[#ECFDF3] text-[#16A36A]" },
  },
  medication: {
    icon: <Heart size={20} />,
    bg: "#ECFDF3",
    text: "#16A36A",
    statusColor: { upcoming: "bg-[#FFF0F7] text-[#E92B86]", active: "bg-[#ECFDF3] text-[#16A36A]" },
  },
};

export default function RemindersPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFD] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "#FFF0F7", color: "#E92B86" }}>
                <Calendar size={21} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "#7B19E6" }}>
                  MamaSure
                </p>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "#101B4D" }}>
                  Reminders
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 sm:text-base" style={{ color: "#64748B" }}>
              Stay on track with your appointments, contributions, and care schedule.
            </p>
          </div>
        </header>

        <div className="grid gap-5">
          {REMINDERS.map((reminder) => {
            const config = TYPE_CONFIG[reminder.type];
            const statusClass = reminder.status === "upcoming" ? "bg-[#FFF0F7] text-[#E92B86]" : "bg-[#ECFDF3] text-[#16A36A]";
            return (
              <Link
                key={reminder.id}
                href="/dashboard/reminders/[id]"
                className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm transition hover:border-[#D7C9F2]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.bg} ${config.text}`}>
                      {config.icon}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#101B4D]">{reminder.title}</p>
                      <p className="text-xs text-[#64748B]">{reminder.type}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-semibold rounded-full px-2 py-1 ${statusClass}`}>
                    {reminder.status}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} className="text-[#64748B]" />
                    <span className="text-[#334155]">{reminder.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} className="text-[#64748B]" />
                    <span className="text-[#334155]">{reminder.time}</span>
                  </div>
                </div>
            </Link>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#101B4D] mb-4">Set a New Reminder</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <button className="flex flex-col items-center gap-2 rounded-xl border border-[#EAECF0] bg-[#F6EEFF] p-4 text-center transition hover:border-[#7B19E6]">
              <Calendar size={20} className="text-[#7B19E6]" />
              <p className="text-sm font-semibold text-[#101B4D]">Appointment</p>
            </button>
            <button className="flex flex-col items-center gap-2 rounded-xl border border-[#EAECF0] bg-[#F6EEFF] p-4 text-center transition hover:border-[#7B19E6]">
              <Target size={20} className="text-[#7B19E6]" />
              <p className="text-sm font-semibold text-[#101B4D]">Contribution</p>
            </button>
            <button className="flex flex-col items-center gap-2 rounded-xl border border-[#EAECF0] bg-[#F6EEFF] p-4 text-center transition hover:border-[#7B19E6]">
              <Heart size={20} className="text-[#7B19E6]" />
              <p className="text-sm font-semibold text-[#101B4D]">Medication</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}