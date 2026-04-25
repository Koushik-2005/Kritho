"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

import type { GeneratedQuestion } from "@/lib/types";

type QuestRunnerProps = {
  questId: number;
};

type SubmitResult = {
  passed: boolean;
  score: number;
  total: number;
  percentage: number;
  performanceLevel: "weak" | "medium" | "strong";
  nextQuestId?: number;
};

export function QuestRunner({ questId }: QuestRunnerProps) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const startedAtRef = useRef(0);
  const hiddenAtRef = useRef<number | null>(null);
  const inactiveMsRef = useRef(0);

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/quest/${questId}/generate`, {
        method: "POST",
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setError(payload?.error ?? "Could not load quest questions.");
        setLoading(false);
        return;
      }

      const loadedQuestions = (payload?.questions ?? []) as GeneratedQuestion[];
      setQuestions(loadedQuestions);
      setAnswers(new Array(loadedQuestions.length).fill(""));
      startedAtRef.current = Date.now();
      setLoading(false);
    }

    void loadQuestions();
  }, [questId]);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current) {
        inactiveMsRef.current += Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      confetti.reset();
    };
  }, []);

  function setAnswer(index: number, value: string) {
    setAnswers((previous) => {
      const next = [...previous];
      next[index] = value;
      return next;
    });
  }

  async function submitAnswers() {
    if (answers.some((answer) => !answer.trim())) {
      setError("Answer all questions before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");

    const timeSpentMinutes = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 60000),
    );
    const inactiveMinutes = Math.round(inactiveMsRef.current / 60000);

    const response = await fetch(`/api/quest/${questId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        questions,
        timeSpentMinutes,
        inactiveMinutes,
      }),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      setError(payload?.error ?? "Failed to submit quest answers.");
      setSubmitting(false);
      return;
    }

    setResult(payload as SubmitResult);
    setSubmitting(false);

    // Fire confetti immediately if passed!
    if ((payload as SubmitResult).passed) {
      const duration = 2.5 * 1000;
      const animationEnd = Date.now() + duration;

      const throwConfetti = () => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return;

        confetti({
          particleCount: 8,
          angle: 60,
          spread: 65,
          origin: { x: 0 },
          colors: ['#10b981', '#34d399', '#f59e0b', '#fbbf24', '#06b6d4']
        });
        confetti({
          particleCount: 8,
          angle: 120,
          spread: 65,
          origin: { x: 1 },
          colors: ['#10b981', '#34d399', '#f59e0b', '#fbbf24', '#06b6d4']
        });

        requestAnimationFrame(throwConfetti);
      };

      confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, zIndex: 9999 });
      throwConfetti();
    }
  }

  if (loading) {
    return <p className="text-[var(--ink-secondary)] font-medium">Summoning adaptive questions...</p>;
  }

  if (error && questions.length === 0) {
    return <p className="rounded-xl bg-rose-100 p-3 text-rose-800">{error}</p>;
  }

  return (
    <div className="space-y-6">
      {questions.map((question, questionIndex) => (
        <section key={questionIndex} className="bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] opacity-70">
            Q{questionIndex + 1} · {question.difficulty}
          </p>
          <h3 className="mt-3 text-lg font-bold text-[var(--ink-primary)] leading-relaxed">{question.question}</h3>
          <div className="mt-4 grid gap-2">
            {question.options.map((option) => {
              const isSelected = answers[questionIndex] === option;
              const isCorrect = option === question.correctAnswer;
              
              let styleClass = "border-[var(--panel-border)] bg-[var(--panel-bg)] hover:bg-slate-50 dark:hover:bg-slate-800/50 text-[var(--ink-primary)]";
              let icon = null;

              if (result) {
                if (isCorrect) {
                  styleClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-400 ring-2 ring-emerald-500/20";
                  icon = "✅";
                } else if (isSelected && !isCorrect) {
                  styleClass = "border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-400 ring-2 ring-rose-500/20";
                  icon = "❌";
                } else {
                  styleClass = "border-[var(--panel-border)] bg-[var(--panel-bg)] text-[var(--ink-secondary)] opacity-50";
                }
              } else if (isSelected) {
                styleClass = "border-[var(--accent-base)] bg-[var(--accent-glow)] ring-2 ring-[var(--accent-base)]/30 font-bold text-[var(--accent-base)]";
              }

              return (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${result ? "cursor-default" : "hover:bg-slate-100"} ${styleClass}`}
                >
                  <input
                    type="radio"
                    name={`question-${questionIndex}`}
                    value={option}
                    checked={isSelected}
                    disabled={!!result}
                    onChange={(event) => setAnswer(questionIndex, event.target.value)}
                    className="mt-0.5"
                  />
                  <span className="flex-1 leading-relaxed">{option}</span>
                  {icon ? <span className="text-base">{icon}</span> : null}
                </label>
              );
            })}
          </div>

          {result && answers[questionIndex] !== question.correctAnswer ? (
             <div className="mt-5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 p-5 border border-indigo-200 dark:border-indigo-900/50">
               <h4 className="font-bold text-indigo-900 dark:text-indigo-400 flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
                 Solution Explanation
               </h4>
               <p className="mt-3 text-sm text-indigo-900 dark:text-indigo-300 leading-relaxed font-bold">Correct Answer: {question.correctAnswer}</p>
               <p className="mt-1.5 text-sm text-indigo-800 dark:text-indigo-200/80 leading-relaxed">{question.explanation}</p>
             </div>
          ) : null}
        </section>
      ))}

      {error ? <p className="rounded-xl bg-rose-100 p-3 text-sm text-rose-800">{error}</p> : null}

      {!result && (
        <button
          type="button"
          onClick={submitAnswers}
          disabled={submitting}
          className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-10 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition hover:shadow-emerald-600/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Quest"}
        </button>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.section
              initial={{ scale: 0.7, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.6 }}
              className={`relative w-full max-w-lg bg-[var(--panel-bg)] rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.5)] p-8 sm:p-10 text-center border-4 ${
                result.passed 
                  ? 'border-emerald-500/70 dark:border-emerald-500/50' 
                  : 'border-rose-500/70 dark:border-rose-500/50'
              }`}
            >
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center justify-center w-24 h-24 rounded-full bg-[var(--panel-bg)] shadow-2xl border-4 border-[var(--panel-border)] text-5xl">
                 {result.passed ? '🏆' : '💔'}
              </div>
              
              <h3 className={`mt-6 text-3xl font-black ${result.passed ? 'text-emerald-500' : 'text-rose-500'}`}>
                {result.passed ? "Level Conquered!" : "Level Failed"}
              </h3>
              
              <p className="mt-5 text-lg font-bold text-[var(--ink-secondary)] bg-[var(--bg-primary)] inline-block px-8 py-3 rounded-full shadow-inner border border-[var(--panel-border)]">
                You scored <span className={`font-black ${result.passed ? 'text-emerald-500' : 'text-rose-500'}`}>{result.score}</span> / <span className="font-black">{result.total}</span>
              </p>

              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                {result.passed ? (
                  result.nextQuestId ? (
                    <Link
                      href={`/quest/${result.nextQuestId}`}
                      className="w-full sm:w-auto rounded-full bg-emerald-500 px-8 py-4 text-sm font-black text-white shadow-lg shadow-emerald-500/40 transition hover:bg-emerald-600 hover:scale-105 active:scale-95"
                    >
                      Play Next Level →
                    </Link>
                  ) : (
                    <Link
                      href="/student-dashboard"
                      className="w-full sm:w-auto rounded-full bg-amber-500 px-8 py-4 text-sm font-black text-white shadow-lg shadow-amber-500/40 transition hover:bg-amber-600 hover:scale-105 active:scale-95"
                    >
                      👑 Topic Mastered!
                    </Link>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="w-full sm:w-auto rounded-full bg-rose-500 px-8 py-4 text-sm font-black text-white shadow-lg shadow-rose-500/40 transition hover:bg-rose-600 hover:scale-105 active:scale-95"
                  >
                    Try Again
                  </button>
                )}
                <Link
                  href="/student-dashboard"
                  className="w-full sm:w-auto rounded-full border-2 border-[var(--panel-border)] bg-transparent px-8 py-4 text-sm font-bold text-[var(--ink-primary)] transition hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Back to Map
                </Link>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}