"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Compass, Trophy, BrainCircuit, User } from "lucide-react";
import { motion } from "framer-motion";

const NAV_LINKS = [
  { name: "Quest Map",   href: "/student-dashboard", icon: Compass },
  { name: "Overview",    href: "/overview", icon: LayoutDashboard },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { name: "Brain Stats", href: "/brain-stats", icon: BrainCircuit },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen border-r border-[var(--panel-border)] bg-[var(--panel-bg)] backdrop-blur-xl sticky top-0 left-0 z-40 transition-colors duration-300">
      {/* Brand */}
      <div className="h-20 flex items-center px-6 border-b border-[var(--panel-border)] overflow-hidden relative">
        <div className="absolute -left-4 -top-4 w-16 h-16 bg-[var(--accent-base)] rounded-full blur-2xl opacity-20" />
        <Link href="/student-dashboard" className="flex items-center gap-3 relative z-10 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-base)] to-teal-500 shadow-lg shadow-emerald-500/30 text-white font-black text-xl group-hover:scale-105 transition-transform">
            K
          </div>
          <span className="text-xl font-black tracking-tight text-[var(--ink-primary)]">
            Kritho AI
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        <h3 className="px-3 text-[11px] font-bold uppercase tracking-widest text-[var(--ink-secondary)] opacity-70 mb-4">
          Main Menu
        </h3>
        {NAV_LINKS.map((link) => {
          let isActive = pathname === link.href;

          // Special case: Keep "Quest Map" highlighted if we navigate into a quest or test page
          if (link.name === "Quest Map" && (pathname.startsWith("/quest") || pathname.startsWith("/test"))) {
            isActive = true;
          }

          const Icon = link.icon;

          return (
            <Link
              key={link.name}
              href={link.href}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group overflow-hidden ${
                isActive
                  ? "text-[var(--accent-base)] bg-[var(--accent-glow)]"
                  : "text-[var(--ink-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-[var(--ink-primary)]"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 w-1 inset-y-2 rounded-r-full bg-[var(--accent-base)]"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon size={18} className={`transition-transform ${isActive ? "scale-110" : "group-hover:scale-110"}`} />
              <span className="relative z-10">{link.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Bottom Footer block */}
      <div className="p-4 border-t border-[var(--panel-border)]">
        <Link href="/profile" className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors group">
          <div className="h-8 w-8 rounded-lg bg-orange-400 flex items-center justify-center text-white text-sm shadow-sm group-hover:scale-105 transition-transform">
            🔥
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-[var(--ink-primary)] truncate">Student Mode</p>
            <p className="text-[10px] text-[var(--ink-secondary)] truncate">Adaptive Engine Active</p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
