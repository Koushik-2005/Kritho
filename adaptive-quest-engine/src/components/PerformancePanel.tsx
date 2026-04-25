"use client";

import Link from "next/link";

interface ResultEntry {
  question: string;
  givenAnswer: string;
  correctAnswer: string;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  correct: boolean;
}

interface PerformancePanelProps {
  topic: string;
  score: number;
  total: number;
  accuracy: number;
  timeTakenSeconds: number;
  speedQpm: number;
  strengths: string[];
  weakAreas: string[];
  adaptiveNote: string;
  xpEarned: number;
  results: ResultEntry[];
}

function AccuracyRing({ pct }: { pct: number }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const filled = (pct / 100) * circumference;
  const color = pct >= 80 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <svg width="96" height="96" viewBox="0 0 96 96">
      <circle cx="48" cy="48" r={radius} stroke="#e2e8f0" strokeWidth="8" fill="none" />
      <circle
        cx="48" cy="48" r={radius}
        stroke={color} strokeWidth="8" fill="none"
        strokeDasharray={`${filled} ${circumference - filled}`}
        strokeDashoffset={circumference * 0.25}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
      <text x="48" y="53" textAnchor="middle" fontSize="16" fontWeight="bold" fill={color}>{pct}%</text>
    </svg>
  );
}

const DIFF_COLORS: Record<string, string> = {
  easy:   "bg-emerald-100 text-emerald-800 border-emerald-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  hard:   "bg-rose-100 text-rose-800 border-rose-200",
};

export function PerformancePanel({
  topic, score, total, accuracy, timeTakenSeconds,
  speedQpm, strengths, weakAreas, adaptiveNote, xpEarned, results,
}: PerformancePanelProps) {
  const mins = Math.floor(timeTakenSeconds / 60);
  const secs = timeTakenSeconds % 60;
  const timeStr = `${mins}m ${secs}s`;

  const overallGrade =
    accuracy >= 80 ? { label: "Excellent", emoji: "🏆", color: "text-emerald-700" }
    : accuracy >= 60 ? { label: "Good",      emoji: "⭐", color: "text-amber-700"   }
    : accuracy >= 40 ? { label: "Fair",      emoji: "💪", color: "text-orange-700"  }
    :                  { label: "Needs Work", emoji: "📚", color: "text-rose-700"   };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Score headline */}
      <div className="panel card-glow p-8 text-center bg-gradient-to-b from-white to-slate-50/80 rounded-3xl border-2 border-slate-200">
        <div className="text-5xl mb-2">{overallGrade.emoji}</div>
        <h2 className={`text-3xl font-extrabold ${overallGrade.color}`}>{overallGrade.label}!</h2>
        <p className="mt-1 text-slate-600 font-medium">Test completed for <span className="font-bold text-slate-900">{topic}</span></p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
          {/* Accuracy ring */}
          <div className="flex flex-col items-center gap-2">
            <AccuracyRing pct={accuracy} />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Accuracy</span>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 text-left">
            <StatBox label="Score" value={`${score} / ${total}`} />
            <StatBox label="Time" value={timeStr} />
            <StatBox label="Speed" value={`${speedQpm} Q/min`} />
            <StatBox label="XP Earned" value={`+${xpEarned} XP`} highlight />
          </div>
        </div>
      </div>

      {/* Strengths & Weak Areas */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="panel card-glow p-5 rounded-2xl border border-emerald-100 bg-emerald-50/40">
          <h3 className="font-bold text-emerald-800 flex items-center gap-2 text-sm uppercase tracking-wider mb-3">
            <span>✅</span> Strengths
          </h3>
          {strengths.length > 0 ? (
            <ul className="space-y-1.5">
              {strengths.map(s => (
                <li key={s} className="text-sm text-emerald-900 bg-white/70 rounded-lg px-3 py-1.5 font-medium capitalize">{s}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-emerald-700 italic">Keep practising to build strengths.</p>
          )}
        </div>

        <div className="panel card-glow p-5 rounded-2xl border border-rose-100 bg-rose-50/40">
          <h3 className="font-bold text-rose-800 flex items-center gap-2 text-sm uppercase tracking-wider mb-3">
            <span>❌</span> Weak Areas
          </h3>
          {weakAreas.length > 0 ? (
            <ul className="space-y-1.5">
              {weakAreas.map(w => (
                <li key={w} className="text-sm text-rose-900 bg-white/70 rounded-lg px-3 py-1.5 font-medium capitalize">{w}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-rose-700 italic">No weak areas — great job!</p>
          )}
        </div>
      </div>

      {/* Adaptive Note */}
      <div className="panel card-glow p-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 flex items-start gap-4">
        <span className="text-2xl flex-shrink-0">🤖</span>
        <div>
          <h3 className="font-bold text-indigo-900 text-sm uppercase tracking-wider mb-1">Adaptive Insight</h3>
          <p className="text-sm text-indigo-800 leading-relaxed">{adaptiveNote}</p>
        </div>
      </div>

      {/* Question-by-question review */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-slate-900">Question Review</h3>
        {results.map((r, i) => (
          <div key={i} className={`panel card-glow p-5 rounded-2xl border-l-4 ${r.correct ? "border-emerald-400 bg-emerald-50/20" : "border-rose-400 bg-rose-50/20"}`}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-base">{r.correct ? "✅" : "❌"}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full border capitalize ${DIFF_COLORS[r.difficulty]}`}>{r.difficulty}</span>
              </div>
              <span className="text-xs font-bold text-slate-400">Q{i + 1}</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">{r.question}</p>
            {!r.correct && (
              <div className="mt-3 rounded-xl bg-white/80 p-3 border border-slate-200 space-y-1">
                <p className="text-xs text-slate-500">Your answer: <span className="font-semibold text-rose-700">{r.givenAnswer || "(no answer)"}</span></p>
                <p className="text-xs text-slate-500">Correct answer: <span className="font-semibold text-emerald-700">{r.correctAnswer}</span></p>
                <p className="text-xs text-indigo-700 mt-1 leading-relaxed">{r.explanation}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-4 pb-8">
        <Link
          href="/student-dashboard"
          className="rounded-full bg-slate-900 px-8 py-3 text-sm font-bold text-white shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all"
        >
          Back to Map
        </Link>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full border-2 border-slate-200 px-8 py-3 text-sm font-bold text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-all"
        >
          Retake Test
        </button>
      </div>
    </div>
  );
}

function StatBox({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl px-4 py-3 ${highlight ? "bg-amber-50 border border-amber-200" : "bg-slate-100 border border-slate-200"}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`text-lg font-extrabold ${highlight ? "text-amber-700" : "text-slate-900"}`}>{value}</p>
    </div>
  );
}
