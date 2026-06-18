import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Sidebar - fixed width on desktop */}
      <Sidebar />

      {/* Main content wrapper - offset by sidebar width on desktop */}
      <div className="flex flex-col md:pl-64 min-h-screen">
        <TopBar />

        {/* Dynamic page content */}
        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
