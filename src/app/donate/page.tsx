"use client";

import { useState } from "react";

export default function DonatePage() {
  const [charityId, setCharityId] = useState("charity-1");
  const [amount, setAmount] = useState(25);
  const [message, setMessage] = useState("");

  async function donate() {
    setMessage("");
    const res = await fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ charityId, amount }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMessage(data.error ?? "Donation failed.");
      return;
    }
    setMessage("Donation recorded successfully.");
  }

  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-semibold">Independent Donation</h1>
      <section className="surface-card grid gap-4 p-5">
        <input value={charityId} onChange={(e) => setCharityId(e.target.value)} className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm" />
        <input
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          type="number"
          min={1}
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
        />
        <button onClick={() => void donate()} className="rounded-lg bg-teal-600 px-4 py-3 text-sm font-medium text-white">
          Donate
        </button>
        {message ? <p className="text-sm text-zinc-300">{message}</p> : null}
      </section>
    </main>
  );
}
