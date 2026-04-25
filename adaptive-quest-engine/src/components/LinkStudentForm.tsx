"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function LinkStudentForm() {
  const [studentUsername, setStudentUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const response = await fetch("/api/parent/link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentUsername }),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      setMessage(result?.error ?? "Unable to link student.");
      setLoading(false);
      return;
    }

    setMessage("Student linked successfully.");
    setStudentUsername("");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="panel card-glow flex flex-col gap-3 p-5">
      <h3 className="text-lg font-semibold text-slate-900">Link a Student</h3>
      <label className="text-sm text-slate-700" htmlFor="student-username">
        Student username
      </label>
      <input
        id="student-username"
        value={studentUsername}
        onChange={(event) => setStudentUsername(event.target.value)}
        placeholder="Enter student username"
        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-500/40 transition focus:ring-4"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
      >
        {loading ? "Linking..." : "Link Student"}
      </button>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </form>
  );
}