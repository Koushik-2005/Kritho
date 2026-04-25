"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type GenerateInsightButtonProps = {
  studentId: number;
};

export function GenerateInsightButton({ studentId }: GenerateInsightButtonProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function handleGenerate() {
    setLoading(true);
    setMessage("");

    const response = await fetch("/api/ai/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId }),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      setMessage(result?.error ?? "Could not generate insight.");
      setLoading(false);
      return;
    }

    setMessage("Insight updated.");
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-60"
      >
        {loading ? "Generating..." : "Generate AI Insight"}
      </button>
      {message ? <span className="text-sm text-slate-600">{message}</span> : null}
    </div>
  );
}