"use client";

import { useEffect, useState } from "react";

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [charities, setCharities] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetch("/api/charities")
      .then((res) => res.json())
      .then((data: { charities?: Array<{ id: string; name: string }> }) => setCharities(data.charities ?? []))
      .catch(() => setCharities([]));
  }, []);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    try {
      const email = String(formData.get("email") ?? "");
      const plan = String(formData.get("plan") ?? "monthly") as "monthly" | "yearly";
      const charityId = String(formData.get("charityId") ?? "");
      const contributionPercent = Number(formData.get("contribution") ?? 10);

      const prefRes = await fetch("/api/subscription/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ charityId, contributionPercent }),
      });
      if (!prefRes.ok) {
        const prefData = (await prefRes.json()) as { error?: string };
        throw new Error(prefData.error ?? "Failed to save charity preference.");
      }

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, plan }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Checkout failed.");
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to continue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 md:px-6">
      <h1 className="text-2xl font-semibold">Start Your Subscription</h1>
      <form
        action={(formData) => {
          void onSubmit(formData);
        }}
        className="surface-card grid gap-4 p-6"
      >
        <label className="grid gap-2 text-sm">
          Full Name
          <input name="fullName" className="rounded-lg border border-zinc-700 bg-zinc-950 p-3" />
        </label>
        <label className="grid gap-2 text-sm">
          Email
          <input required name="email" type="email" className="rounded-lg border border-zinc-700 bg-zinc-950 p-3" />
        </label>
        <label className="grid gap-2 text-sm">
          Plan
          <select name="plan" className="rounded-lg border border-zinc-700 bg-zinc-950 p-3">
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly (Discounted)</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          Charity
          <select name="charityId" required className="rounded-lg border border-zinc-700 bg-zinc-950 p-3">
            <option value="">Select charity</option>
            {charities.map((charity) => (
              <option key={charity.id} value={charity.id}>
                {charity.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          Charity Contribution %
          <input
            name="contribution"
            type="number"
            min={10}
            max={100}
            defaultValue={10}
            className="rounded-lg border border-zinc-700 bg-zinc-950 p-3"
          />
        </label>
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-teal-600 px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Redirecting..." : "Continue to Checkout"}
        </button>
      </form>
    </main>
  );
}
