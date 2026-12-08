import Link from "next/link";
import { GraduationCap, BookOpen, Play, Shield, Heart, Calendar } from "lucide-react";

const EDUCATION_ARTICLES = [
  {
    id: "edu_1",
    title: "What to Expect in Your First Trimester",
    category: "Pregnancy Care",
    readTime: "5 min",
    icon: <Heart size={20} />,
  },
  {
    id: "edu_2",
    title: "Nutrition During Pregnancy",
    category: "Nutrition",
    readTime: "7 min",
    icon: <Shield size={20} />,
  },
  {
    id: "edu_3",
    title: "Preparing for Delivery",
    category: "Birth Preparation",
    readTime: "6 min",
    icon: <Calendar size={20} />,
  },
  {
    id: "edu_4",
    title: "Postnatal Care Tips",
    category: "Postpartum",
    readTime: "5 min",
    icon: <BookOpen size={20} />,
  },
];

const VIDEOS = [
  {
    id: "vid_1",
    title: "Breathing Techniques for Labour",
    duration: "12:30",
    icon: <Play size={20} />,
  },
  {
    id: "vid_2",
    title: "Breastfeeding Basics",
    duration: "15:45",
    icon: <Play size={20} />,
  },
];

export default function EducationPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFD] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "#EEF5FF", color: "#3282D8" }}>
                <GraduationCap size={21} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "#7B19E6" }}>
                  MamaSure
                </p>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "#101B4D" }}>
                  Learn
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 sm:text-base" style={{ color: "#64748B" }}>
              Maternal health resources to support you through every stage of pregnancy.
            </p>
          </div>
        </header>

        <section className="mb-8">
          <h2 className="text-lg font-bold text-[#101B4D] mb-6">Articles</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EDUCATION_ARTICLES.map((article) => (
              <Link
                key={article.id}
                href="/dashboard/education/[id]"
                className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm transition hover:border-[#D7C9F2]"
              >
                <div className="flex h-48 w-full items-center justify-center rounded-xl border border-[#EAECF0] bg-[#F6EEFF] mb-4">
                  {article.icon}
                </div>
                <h3 className="text-lg font-bold text-[#101B4D] mb-2">{article.title}</h3>
                <p className="text-xs text-[#64748B] mb-3">{article.category}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#334155]">{article.readTime} read</span>
                  <span className="text-xs font-semibold text-[#7B19E6]">Read →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#101B4D]">Video Guides</h2>
            <Link href="/dashboard/education/videos" className="text-sm font-semibold text-[#7B19E6]">
              View all →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {VIDEOS.map((video) => (
              <Link key={video.id} href="/dashboard/education/videos/[id]" className="flex items-center gap-3 rounded-xl border border-[#EAECF0] bg-[#FFF0F7] p-4 transition hover:border-[#D7C9F2]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E92B86]/10 text-[#E92B86]">
                  {video.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#101B4D]">{video.title}</p>
                  <p className="text-xs text-[#64748B]">{video.duration}</p>
                </div>
                <span className="text-xs font-semibold text-[#7B19E6]">Watch →</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}