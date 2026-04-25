"use client";

export const dynamic = "force-dynamic";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { UserRole } from "@/lib/types";

type Mode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [mode, setMode] = useState<Mode>("login");
  const [role, setRole] = useState<UserRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [schoolId, setSchoolId] = useState(101);
  const [studentUsername, setStudentUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function routeByRole(nextRole: UserRole) {
    if (nextRole === "parent") {
      router.push("/parent-dashboard");
      return;
    }

    router.push("/student-dashboard");
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const result = await supabase.auth.signInWithPassword({ email, password });

    if (result.error || !result.data.user) {
      setMessage(result.error?.message ?? "Could not sign in.");
      setLoading(false);
      return;
    }

    const metadataRole = result.data.user.user_metadata?.role;
    const resolvedRole: UserRole = metadataRole === "parent" ? "parent" : "student";
    setLoading(false);
    routeByRole(resolvedRole);
    router.refresh();
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const signUpResult = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
        },
      },
    });

    if (signUpResult.error || !signUpResult.data.user) {
      setMessage(signUpResult.error?.message ?? "Could not sign up.");
      setLoading(false);
      return;
    }

    const profileResponse = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authUserId: signUpResult.data.user.id,
        username,
        password,
        role,
        schoolId,
        studentUsername: role === "parent" ? studentUsername || undefined : undefined,
      }),
    });

    const profilePayload = await profileResponse.json().catch(() => null);

    if (!profileResponse.ok) {
      setMessage(profilePayload?.error ?? "Profile setup failed.");
      setLoading(false);
      return;
    }

    if (!signUpResult.data.session) {
      setMessage(
        "Account created. Verify your email if confirmation is enabled, then log in.",
      );
      setLoading(false);
      setMode("login");
      return;
    }

    setLoading(false);
    routeByRole(role);
    router.refresh();
  }

  return (
    <main className="shell">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="stagger-fade panel card-glow p-7">
          <span className="hero-chip">Adaptive Quest Engine</span>
          <h1 className="mt-4 text-4xl font-bold text-slate-900 sm:text-5xl">
            Learn Like a Game.
            <br />
            Track Like a Pro.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-700">
            Students unlock missions with AI-generated micro-quests while parents get
            real-time performance and focus analytics.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="panel p-3 text-center">
              <p className="text-2xl font-bold text-cyan-700">3</p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Questions/Quest</p>
            </div>
            <div className="panel p-3 text-center">
              <p className="text-2xl font-bold text-teal-700">RLS</p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Secure Access</p>
            </div>
            <div className="panel p-3 text-center">
              <p className="text-2xl font-bold text-orange-600">AI</p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Gemini Powered</p>
            </div>
          </div>
        </div>

        <div className="stagger-fade panel card-glow p-7" style={{ animationDelay: "120ms" }}>
          <div className="mb-6 flex gap-2 rounded-full bg-slate-200 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                mode === "login" ? "bg-slate-900 text-white" : "text-slate-700"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                mode === "register" ? "bg-slate-900 text-white" : "text-slate-700"
              }`}
            >
              Register
            </button>
          </div>

          <form
            onSubmit={mode === "login" ? handleLogin : handleRegister}
            className="space-y-4"
          >
            {mode === "register" ? (
              <>
                <div className="grid gap-2">
                  <label htmlFor="username" className="text-sm font-medium text-slate-700">
                    Username
                  </label>
                  <input
                    id="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-500/40 transition focus:ring-4"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-medium text-slate-700">Role</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setRole("student")}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                        role === "student"
                          ? "bg-cyan-600 text-white"
                          : "border border-slate-300 text-slate-700"
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("parent")}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                        role === "parent"
                          ? "bg-cyan-600 text-white"
                          : "border border-slate-300 text-slate-700"
                      }`}
                    >
                      Parent
                    </button>
                  </div>
                </div>
                <div className="grid gap-2">
                  <label htmlFor="schoolId" className="text-sm font-medium text-slate-700">
                    School ID
                  </label>
                  <input
                    id="schoolId"
                    type="number"
                    min={0}
                    value={schoolId}
                    onChange={(event) => setSchoolId(Number(event.target.value))}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-500/40 transition focus:ring-4"
                    required
                  />
                </div>
                {role === "parent" ? (
                  <div className="grid gap-2">
                    <label
                      htmlFor="studentUsername"
                      className="text-sm font-medium text-slate-700"
                    >
                      Your child&apos;s username <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="studentUsername"
                      value={studentUsername}
                      onChange={(event) => setStudentUsername(event.target.value)}
                      placeholder="e.g. arjun_student"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-500/40 transition focus:ring-4"
                      required
                    />
                    <p className="text-xs text-slate-500">
                      Your child must register first as a Student.
                    </p>
                  </div>
                ) : null}
              </>
            ) : null}

            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-700">
                {mode === "login" && role === "parent" ? "Your email" : "Email"}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-500/40 transition focus:ring-4"
                required
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-500/40 transition focus:ring-4"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {loading
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Login"
                  : "Create Account"}
            </button>

            {message ? <p className="text-sm text-slate-700">{message}</p> : null}

            {mode === "login" && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-700">Login guide:</p>
                <p>🎓 <strong>Student</strong> — use your own email &amp; password.</p>
                <p>👨‍👩‍👧 <strong>Parent</strong> — use <em>your own</em> email &amp; password (not your child&apos;s).</p>
              </div>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}