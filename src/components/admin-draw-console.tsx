"use client";

import { useState } from "react";

interface DrawPublishResult {
  mode: "random" | "algorithmic";
  drawNumbers: number[];
  payouts: Record<string, number>;
}

export function AdminDrawConsole() {
  const [result, setResult] = useState<DrawPublishResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runDraw(mode: "random" | "algorithmic") {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/draw/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, totalPool: 12000, rolloverIn: 2000 }),
      });
      const data = (await response.json()) as DrawPublishResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "Failed to run draw publish.");
      }
      setResult(data);
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : "Draw execution failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="surface-card space-y-4 p-5">
      <div>
        <h2 className="text-lg font-semibold">Draw Control Console</h2>
        <p className="mt-1 text-sm text-zinc-400">Simulate and publish monthly draw outcomes before final release.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          disabled={loading}
          onClick={() => {
            void runDraw("algorithmic");
          }}
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Run Algorithmic Publish
        </button>
        <button
          disabled={loading}
          onClick={() => {
            void runDraw("random");
          }}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium disabled:opacity-60"
        >
          Run Random Publish
        </button>
      </div>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      {result ? (
        <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 text-sm">
          <p>Mode: {result.mode}</p>
          <p className="mt-1">Draw Numbers: {result.drawNumbers.join(", ")}</p>
          <p className="mt-1">Payouts: {Object.keys(result.payouts).length}</p>
        </div>
      ) : null}
    </section>
  );
}
