"use client";

import { useEffect, useRef, useState } from "react";
import type { GeneratedQuestion } from "@/lib/types";
import { PerformancePanel } from "@/components/PerformancePanel";

interface TestRunnerProps {
  topic: string;
  timeLimitSeconds: number;
}

type TestResult = {
  score: number;
  total: number;
  accuracy: number;
  timeTakenSeconds: number;
  speedQpm: number;
  strengths: string[];
  weakAreas: string[];
  adaptiveNote: string;
  xpEarned: number;
  results: Array<{
    question: string;
    givenAnswer: string;
    correctAnswer: string;
    explanation: string;
    difficulty: "easy" | "medium" | "hard";
    correct: boolean;
  }>;
};

type TaggedQuestion = GeneratedQuestion & { difficulty: "easy" | "medium" | "hard" };

export function TestRunner({ topic, timeLimitSeconds }: TestRunnerProps) {
  const [phase, setPhase] = useState<"loading" | "testing" | "submitting" | "done" | "error">("loading");
  const [questions, setQuestions] = useState<TaggedQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [error, setError] = useState("");
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const startedAtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Fullscreen management ─────────────────────────────────────
  useEffect(() => {
    function enterFullscreen() {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        el.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {/* user denied — silently continue */});
      }
    }
    enterFullscreen();

    function onFullscreenChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  function exitFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  // Load questions
  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/test/${encodeURIComponent(topic)}/generate`, { method: "POST" });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(payload?.error ?? "Failed to generate test questions.");
        setPhase("error");
        return;
      }
      setQuestions((payload.questions ?? []) as TaggedQuestion[]);
      setAnswers(new Array((payload.questions ?? []).length).fill(""));
      startedAtRef.current = Date.now();
      setPhase("testing");
    }
    void load();
  }, [topic]);

  // Countdown timer
  useEffect(() => {
    if (phase !== "testing") return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          void submitTest(true); // auto-submit on timeout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function setAnswer(index: number, value: string) {
    setAnswers(prev => { const next = [...prev]; next[index] = value; return next; });
  }

  async function submitTest(autoSubmit = false) {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!autoSubmit && answers.some(a => !a.trim())) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setPhase("submitting");
    setError("");
    const timeTaken = Math.round((Date.now() - startedAtRef.current) / 1000);

    const res = await fetch(`/api/test/${encodeURIComponent(topic)}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, questions, timeTakenSeconds: timeTaken, topic }),
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      setError(payload?.error ?? "Submission failed.");
      setPhase("testing");
      return;
    }
    setTestResult(payload as TestResult);
    exitFullscreen(); // exit fullscreen when test is done
    setPhase("done");
  }

  // ── LOADING ──────────────────────────────────────────────────
  if (phase === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
        <p className="text-[var(--ink-secondary)] font-medium">Generating your test questions…</p>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="panel card-glow p-6 text-rose-800 bg-rose-50 border border-rose-200 rounded-2xl">
        <p className="font-bold">Error: {error}</p>
      </div>
    );
  }

  // ── DONE ─────────────────────────────────────────────────────
  if (phase === "done" && testResult) {
    return <PerformancePanel topic={topic} {...testResult} />;
  }

  // ── TESTING ──────────────────────────────────────────────────
  const mins = Math.floor(timeLeft / 60);
  const secs = String(timeLeft % 60).padStart(2, "0");
  const isUrgent = timeLeft < 120;

  return (
    <div className="space-y-6">
      {/* Sticky timer bar */}
      <div className={`sticky top-0 z-30 flex items-center justify-between px-6 py-3 rounded-2xl shadow-lg border ${
        isUrgent ? "bg-rose-600 border-rose-700" : "bg-slate-900 border-slate-800"
      } text-white transition-colors duration-500`}>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold opacity-80">Test Mode</span>
          <span className="text-sm font-bold text-white/60">·</span>
          <span className="text-sm font-bold">{topic}</span>
        </div>
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span className={`text-lg font-mono font-extrabold ${isUrgent ? "animate-pulse" : ""}`}>
            {mins}:{secs}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm opacity-70">{answers.filter(a => a).length}/{questions.length} answered</span>
          {isFullscreen && (
            <button
              type="button"
              onClick={exitFullscreen}
              title="Exit fullscreen"
              className="flex items-center gap-1 text-xs font-semibold bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M16 3v3a2 2 0 0 0 2 2h3"/><path d="M8 21v-3a2 2 0 0 0-2-2H3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
              Exit
            </button>
          )}
        </div>
      </div>

      {/* Questions */}
      {questions.map((q, qi) => {
        const DIFF_BADGE: Record<string, string> = {
          easy:   "bg-emerald-100 text-emerald-700 border-emerald-200",
          medium: "bg-amber-100 text-amber-700 border-amber-200",
          hard:   "bg-rose-100 text-rose-700 border-rose-200",
        };
        return (
          <section key={qi} className="bg-[var(--panel-bg)] border border-[var(--panel-border)] p-6 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider opacity-70">Q{qi + 1}</span>
              <span className={`text-[11px] font-bold border px-2 py-0.5 rounded-full capitalize ${DIFF_BADGE[q.difficulty]} bg-opacity-10 dark:bg-opacity-20`}>
                {q.difficulty}
              </span>
            </div>
            <h3 className="text-base font-semibold text-[var(--ink-primary)] leading-relaxed">{q.question}</h3>
            <div className="mt-4 grid gap-2">
              {q.options.map(opt => {
                const isSelected = answers[qi] === opt;
                return (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all ${
                      isSelected
                        ? "border-[var(--accent-base)] bg-[var(--accent-glow)] ring-2 ring-[var(--accent-base)]/30 font-bold text-[var(--accent-base)]"
                        : "border-[var(--panel-border)] bg-[var(--panel-bg)] hover:bg-slate-50 dark:hover:bg-slate-800/50 text-[var(--ink-primary)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`tq-${qi}`}
                      value={opt}
                      checked={isSelected}
                      onChange={e => setAnswer(qi, e.target.value)}
                      className="accent-[var(--accent-base)]"
                    />
                    <span className="flex-1 leading-relaxed text-[var(--ink-primary)]">{opt}</span>
                  </label>
                );
              })}
            </div>
          </section>
        );
      })}

      {error && <p className="rounded-xl bg-rose-100 p-3 text-sm text-rose-800 font-medium">{error}</p>}

      {/* Submit */}
      <div className="flex items-center justify-between pb-10">
        <p className="text-sm text-[var(--ink-secondary)] font-medium">
          {answers.filter(a => a).length} of {questions.length} answered
        </p>
        <button
          type="button"
          onClick={() => submitTest(false)}
          disabled={phase === "submitting"}
          className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-10 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {phase === "submitting" ? "Submitting…" : "Submit Test"}
        </button>
      </div>
    </div>
  );
}
