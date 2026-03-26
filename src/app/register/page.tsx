"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    try {
      const fullName = String(formData.get("fullName") ?? "");
      const email = String(formData.get("email") ?? "");
      const password = String(formData.get("password") ?? "");

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Registration failed.");

      window.location.href = "/signup";
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not register.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md space-y-4 px-4 py-8">
      <h1 className="text-2xl font-semibold">Create Account</h1>
      <form
        action={(formData) => {
          void onSubmit(formData);
        }}
        className="surface-card grid gap-4 p-6"
      >
        <label className="grid gap-2 text-sm">
          Full Name
          <input required name="fullName" className="rounded-lg border border-zinc-700 bg-zinc-950 p-3" />
        </label>
        <label className="grid gap-2 text-sm">
          Email
          <input required name="email" type="email" className="rounded-lg border border-zinc-700 bg-zinc-950 p-3" />
        </label>
        <label className="grid gap-2 text-sm">
          Password
          <input required name="password" type="password" className="rounded-lg border border-zinc-700 bg-zinc-950 p-3" />
        </label>
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-teal-600 px-4 py-3 font-medium text-white disabled:opacity-70"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>
    </main>
  );
}
