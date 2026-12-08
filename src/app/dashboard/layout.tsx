import { DashboardSidebar } from "./_components/Sidebar";

export const metadata = {
  title: "MamaSure Dashboard",
  description: "Your maternity savings dashboard",
};

export default function DashboardLayout({
  children,
  fullName,
}: {
  children: React.ReactNode;
  fullName?: string;
}) {
  return (
    <div className="flex h-screen bg-[#FCFCFD]">
      <DashboardSidebar fullName={fullName ?? "MamaSure User"} />
      <main className="flex-1 overflow-y-auto p-4 lg:p-6">
        {children}
      </main>
    </div>
  );
}