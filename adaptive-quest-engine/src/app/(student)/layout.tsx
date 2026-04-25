import { Sidebar } from "@/components/Sidebar";
import { TopHeader } from "@/components/TopHeader";
import { getSessionProfile } from "@/lib/session";

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getSessionProfile();

  return (
    <div className="flex h-screen w-full bg-[var(--bg-secondary)] overflow-hidden transition-colors duration-300">
      {/* Persistent Left Navigation */}
      <Sidebar />

      {/* Main Content Pane */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        {/* Sticky Header */}
        <TopHeader username={profile?.username} />

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto w-full p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
