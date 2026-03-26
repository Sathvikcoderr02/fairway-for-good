"use client";

import { useEffect, useState } from "react";

interface Proof {
  id: string;
  draw_result_id: string;
  review_status: "pending" | "approved" | "rejected";
}

interface Payout {
  id: string;
  draw_result_id: string;
  status: "pending" | "paid";
}

export function AdminWinnersPayouts() {
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  async function load() {
    const [proofRes, payoutRes] = await Promise.all([fetch("/api/admin/winner-proofs"), fetch("/api/admin/payouts")]);
    if (proofRes.ok) {
      const proofData = (await proofRes.json()) as { proofs?: Proof[] };
      setProofs(proofData.proofs ?? []);
    }
    if (payoutRes.ok) {
      const payoutData = (await payoutRes.json()) as { payouts?: Payout[] };
      setPayouts(payoutData.payouts ?? []);
    }
  }

  useEffect(() => {
    let mounted = true;
    Promise.all([fetch("/api/admin/winner-proofs"), fetch("/api/admin/payouts")])
      .then(async ([proofRes, payoutRes]) => {
        if (proofRes.ok) {
          const proofData = (await proofRes.json()) as { proofs?: Proof[] };
          if (mounted) setProofs(proofData.proofs ?? []);
        }
        if (payoutRes.ok) {
          const payoutData = (await payoutRes.json()) as { payouts?: Payout[] };
          if (mounted) setPayouts(payoutData.payouts ?? []);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  async function review(id: string, reviewStatus: "approved" | "rejected") {
    await fetch(`/api/admin/winner-proofs/${id}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewStatus }),
    });
    await load();
  }

  async function markPaid(id: string) {
    await fetch(`/api/admin/payouts/${id}/pay`, { method: "PATCH" });
    await load();
  }

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <article className="surface-card space-y-3 p-5">
        <h2 className="text-lg font-semibold">Winner Proof Reviews</h2>
        {proofs.map((proof) => (
          <div key={proof.id} className="rounded-lg border border-zinc-800 p-3 text-sm">
            <p>{proof.draw_result_id}</p>
            <p className="mt-1 text-teal-300">{proof.review_status}</p>
            <div className="mt-2 flex gap-2">
              <button onClick={() => void review(proof.id, "approved")} className="rounded border border-zinc-700 px-2 py-1">
                Approve
              </button>
              <button onClick={() => void review(proof.id, "rejected")} className="rounded border border-zinc-700 px-2 py-1">
                Reject
              </button>
            </div>
          </div>
        ))}
      </article>
      <article className="surface-card space-y-3 p-5">
        <h2 className="text-lg font-semibold">Payout Queue</h2>
        {payouts.map((payout) => (
          <div key={payout.id} className="flex items-center justify-between rounded-lg border border-zinc-800 p-3 text-sm">
            <div>
              <p>{payout.draw_result_id}</p>
              <p className="text-teal-300">{payout.status}</p>
            </div>
            <button onClick={() => void markPaid(payout.id)} className="rounded border border-zinc-700 px-2 py-1">
              Mark Paid
            </button>
          </div>
        ))}
      </article>
    </section>
  );
}
