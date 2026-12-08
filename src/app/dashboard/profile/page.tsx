import Link from "next/link";
import { User, Mail, MapPin, ShieldCheck, Calendar, Heart, ArrowRight, Bell } from "lucide-react";

export default function ProfilePage() {
  const user = {
    fullName: "MamaSure User",
    email: "user@example.com",
    phone: "+254 700 000 000",
    location: "Nairobi, Kenya",
    memberSince: "January 2026",
    journeyStage: "Preparing for pregnancy",
    expectedDelivery: "Not set",
  };

  return (
    <div className="min-h-screen bg-[#FCFCFD] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F6EEFF] text-[#7B19E6]">
            <User size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#64748B]">My Profile</p>
            <h1 className="mt-1 text-2xl font-bold text-[#101B4D]">{user.fullName}</h1>
          </div>
        </header>

        <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm mb-8">
          <h2 className="text-lg font-bold text-[#101B4D] mb-6">Account Details</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 rounded-xl border border-transparent hover:bg-[#FAF8FF] transition">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <User size={20} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-[#64748B]">Full Name</p>
                <p className="text-sm font-semibold text-[#101B4D]">{user.fullName}</p>
              </div>
              <Link href="/dashboard/profile/edit" className="text-xs font-semibold text-[#7B19E6] flex items-center gap-1">
                Edit <ArrowRight size={14} />
              </Link>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-xl border border-transparent hover:bg-[#FAF8FF] transition">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <Mail size={20} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-[#64748B]">Email</p>
                <p className="text-sm font-semibold text-[#101B4D]">{user.email}</p>
              </div>
              <Link href="/dashboard/profile/edit" className="text-xs font-semibold text-[#7B19E6] flex items-center gap-1">
                Edit <ArrowRight size={14} />
              </Link>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-xl border border-transparent hover:bg-[#FAF8FF] transition">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6EEFF] text-[#7B19E6]">
                <MapPin size={20} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-[#64748B]">Location</p>
                <p className="text-sm font-semibold text-[#101B4D]">{user.location}</p>
              </div>
              <Link href="/dashboard/profile/edit" className="text-xs font-semibold text-[#7B19E6] flex items-center gap-1">
                Edit <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm mb-8">
          <h2 className="text-lg font-bold text-[#101B4D] mb-6">Journey Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="p-4 rounded-xl border border-[#EAECF0] bg-[#F6EEFF]">
              <p className="text-xs font-semibold text-[#64748B]">Journey Stage</p>
              <p className="mt-1 text-lg font-bold text-[#101B4D]">{user.journeyStage}</p>
            </div>
            <div className="p-4 rounded-xl border border-[#EAECF0] bg-[#F6EEFF]">
              <p className="text-xs font-semibold text-[#64748B]">Expected Delivery</p>
              <p className="mt-1 text-lg font-bold text-[#101B4D]">{user.expectedDelivery}</p>
            </div>
            <div className="p-4 rounded-xl border border-[#EAECF0] bg-[#F6EEFF]">
              <p className="text-xs font-semibold text-[#64748B]">Member Since</p>
              <p className="mt-1 text-lg font-bold text-[#101B4D]">{user.memberSince}</p>
            </div>
            <div className="p-4 rounded-xl border border-[#EAECF0] bg-[#F6EEFF]">
              <p className="text-xs font-semibold text-[#64748B]">Phone Number</p>
              <p className="mt-1 text-lg font-bold text-[#101B4D]">{user.phone}</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#101B4D]">Preferences</h2>
            <Link href="/dashboard/profile/settings" className="text-sm font-semibold text-[#7B19E6]">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl border border-transparent bg-[#F6EEFF]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#7B19E6]">
                  <Bell size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#101B4D]">Push Notifications</p>
                  <p className="text-xs text-[#64748B]">Get reminders for appointments and contributions</p>
                </div>
              </div>
              <button className="relative h-6 w-11 rounded-full bg-[#EAECF0] after:absolute after:top-1 after:left-1 after:h-4 after:w-4 after:bg-white after:rounded-full after:transition">
                <span className="sr-only">Toggle notifications</span>
              </button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl border border-transparent bg-[#F6EEFF]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-[#7B19E6]">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#101B4D]">Email Updates</p>
                  <p className="text-xs text-[#64748B]">Receive health tips and plan updates</p>
                </div>
              </div>
              <button className="relative h-6 w-11 rounded-full bg-[#EAECF0] after:absolute after:top-1 after:left-1 after:h-4 after:w-4 after:bg-white after:rounded-full after:transition">
                <span className="sr-only">Toggle email updates</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}