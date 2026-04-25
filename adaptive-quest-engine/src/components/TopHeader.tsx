"use client";

import Link from "next/link";
import { Bell, Menu } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { SignOutButton } from "./SignOutButton";

export function TopHeader({
  username = "Student",
}: {
  username?: string;
}) {
  const initial = username?.[0]?.toUpperCase() || "S";
  
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[var(--panel-border)] bg-[var(--panel-bg)]/80 px-6 backdrop-blur-md transition-colors duration-300">
      
      {/* Mobile Hamburger (Visible only on small screens) */}
      <div className="flex items-center gap-4 lg:hidden">
        <button className="text-[var(--ink-secondary)] hover:text-[var(--accent-base)] transition-colors">
          <Menu size={24} />
        </button>
        <span className="text-xl font-black tracking-tight text-[var(--ink-primary)]">
          Kritho AI
        </span>
      </div>

      <div className="hidden lg:block w-72" />

      {/* Right side utilities */}
      <div className="flex items-center gap-3 sm:gap-5">
        <button className="relative flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <Bell size={18} />
          {/* Notification dot */}
          <span className="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-[var(--panel-bg)]" />
        </button>
        
        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
        
        <ThemeToggle />
        
        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

        {/* Profile Link & Sign out */}
        <div className="flex items-center gap-3">
          <Link href="/profile" className="flex items-center gap-3 group hover:opacity-80 transition-opacity">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-bold text-[var(--ink-primary)] leading-tight group-hover:text-[var(--accent-base)] transition-colors">{username}</p>
              <p className="text-[11px] font-medium text-[var(--ink-secondary)]">View Profile</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-cyan-400 to-[var(--accent-base)] shadow-sm shadow-emerald-500/20 border-2 border-[var(--panel-bg)] flex items-center justify-center text-white font-bold text-sm">
              {initial}
            </div>
          </Link>
          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block mx-1" />
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
