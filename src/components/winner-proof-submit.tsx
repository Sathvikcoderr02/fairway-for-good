"use client";

import { useEffect, useState } from "react";

interface Proof {
  id: string;
  draw_result_id: string;
  file_url: string;
  review_status: "pending" | "approved" | "rejected";
}

export function WinnerProofSubmit() {
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [drawResultId, setDrawResultId] = useState("dr-1");
  const [fileUrl, setFileUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  async function loadProofs() {
    const res = await fetch("/api/winner-proofs");
    const data = (await res.json()) as { proofs?: Proof[]; error?: string };
    if (res.ok) setProofs(data.proofs ?? []);
    else setError(data.error ?? "Could not load proofs.");
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/winner-proofs")
      .then(async (res) => {
        const data = (await res.json()) as { proofs?: Proof[]; error?: string };
        if (!mounted) return;
        if (res.ok) setProofs(data.proofs ?? []);
        else setError(data.error ?? "Could not load proofs.");
      })
      .catch(() => {
        if (mounted) setError("Could not load proofs.");
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function submitProof() {
    setError("");
    let resolvedFileUrl = fileUrl;
    if (file) {
      const form = new FormData();
      form.append("file", file);
      const uploadRes = await fetch("/api/winner-proofs/upload", { method: "POST", body: form });
      const uploadData = (await uploadRes.json()) as { fileUrl?: string; error?: string };
      if (!uploadRes.ok || !uploadData.fileUrl) {
        setError(uploadData.error ?? "Could not upload file.");
        return;
      }
      resolvedFileUrl = uploadData.fileUrl;
    }

    const res = await fetch("/api/winner-proofs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ drawResultId, fileUrl: resolvedFileUrl }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not submit proof.");
      return;
    }
    setFileUrl("");
    setFile(null);
    await loadProofs();
  }

  return (
    <section className="surface-card space-y-4 p-5">
      <h2 className="text-lg font-semibold">Winner Verification Upload</h2>
      <div className="grid gap-2 md:grid-cols-[1fr_2fr_1.6fr_auto]">
        <input
          value={drawResultId}
          onChange={(e) => setDrawResultId(e.target.value)}
          placeholder="draw result id"
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-sm"
        />
        <input
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          placeholder="proof screenshot URL (optional if file selected)"
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-sm"
        />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-sm" />
        <button onClick={() => void submitProof()} className="rounded-lg bg-teal-600 px-3 py-2 text-sm text-white">
          Submit
        </button>
      </div>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <div className="space-y-2">
        {proofs.map((proof) => (
          <div key={proof.id} className="rounded-lg border border-zinc-800 p-3 text-sm">
            <p>{proof.draw_result_id}</p>
            <p className="text-zinc-400">{proof.file_url}</p>
            <p className="mt-1 text-teal-300">{proof.review_status}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
