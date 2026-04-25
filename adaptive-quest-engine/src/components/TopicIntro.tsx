"use client";

import { useState } from "react";
import type { TopicIntroData } from "@/lib/curriculum";

interface TopicIntroProps {
  topic: string;
  levelNum: number;
  difficulty: "easy" | "medium" | "hard";
  intro: TopicIntroData;
  onStart: () => void;
}

const DIFFICULTY_META = {
  easy:   { label: "Level 1 · Easy",   color: "text-emerald-700 bg-emerald-50 border-emerald-200",  ring: "ring-emerald-400/30" },
  medium: { label: "Level 2 · Medium", color: "text-amber-700 bg-amber-50 border-amber-200",         ring: "ring-amber-400/30"   },
  hard:   { label: "Level 3 · Hard",   color: "text-rose-700 bg-rose-50 border-rose-200",            ring: "ring-rose-400/30"    },
};

export function TopicIntro({ topic, levelNum, difficulty, intro, onStart }: TopicIntroProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const meta = DIFFICULTY_META[difficulty];

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      {/* Header card */}
      <div className={`panel card-glow p-8 rounded-3xl border-2 ring-4 ${meta.ring} border-slate-200 bg-gradient-to-br from-white to-slate-50/80`}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span className={`inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${meta.color}`}>
              {meta.label}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{topic}</h1>
            <p className="mt-1 text-sm font-medium text-indigo-600">{intro.subject}</p>
          </div>
          <div className="text-5xl select-none">
            {difficulty === "easy" ? "🌱" : difficulty === "medium" ? "⚡" : "🔥"}
          </div>
        </div>

        <p className="mt-5 text-base text-slate-700 leading-relaxed">{intro.intro}</p>
      </div>

      {/* Key concepts / formulas */}
      {intro.concepts.length > 0 && (
        <div className="panel card-glow p-6 rounded-2xl bg-indigo-50/60 border border-indigo-100">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-indigo-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            {intro.formulaLabel ?? "Key Concepts"}
          </h2>
          <ul className="mt-4 space-y-2">
            {intro.concepts.map((c, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-800">
                <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-indigo-200 text-indigo-800 font-bold text-xs flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="font-mono leading-relaxed bg-white/70 px-2 py-0.5 rounded">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Acknowledge + Start */}
      <div className="panel card-glow p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-4 bg-white border border-slate-200">
        <label className="flex items-center gap-3 cursor-pointer flex-1">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="w-4 h-4 rounded accent-indigo-600"
          />
          <span className="text-sm text-slate-700 font-medium">
            I have reviewed the key concepts and I&apos;m ready to begin.
          </span>
        </label>
        <button
          onClick={onStart}
          disabled={!acknowledged}
          className="w-full sm:w-auto rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 whitespace-nowrap"
        >
          🚀 Start Level {levelNum}
        </button>
      </div>
    </div>
  );
}
