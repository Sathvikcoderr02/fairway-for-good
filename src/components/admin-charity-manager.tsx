"use client";

import { useEffect, useState } from "react";

interface CharityRow {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export function AdminCharityManager() {
  const [rows, setRows] = useState<CharityRow[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadRows() {
    const res = await fetch("/api/admin/charities");
    const data = (await res.json()) as { charities?: CharityRow[]; error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not load charities.");
      return;
    }
    setRows(data.charities ?? []);
  }

  useEffect(() => {
    void loadRows();
  }, []);

  async function createCharity() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/charities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Could not create charity.");
      }
      setName("");
      setSlug("");
      await loadRows();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Creation failed.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteCharity(id: string) {
    const res = await fetch(`/api/admin/charities/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadRows();
    }
  }

  return (
    <section className="surface-card space-y-4 p-5">
      <div>
        <h2 className="text-lg font-semibold">Charity Management</h2>
        <p className="mt-1 text-sm text-zinc-400">Create and maintain listed charities from admin panel.</p>
      </div>
      <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Charity name"
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-sm"
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="charity-slug"
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-sm"
        />
        <button
          disabled={loading || !name || !slug}
          onClick={() => {
            void createCharity();
          }}
          className="rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Add
        </button>
      </div>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center justify-between rounded-lg border border-zinc-800 p-3">
            <div>
              <p className="font-medium">{row.name}</p>
              <p className="text-xs text-zinc-400">{row.slug}</p>
            </div>
            <button
              onClick={() => {
                void deleteCharity(row.id);
              }}
              className="rounded-md border border-zinc-700 px-2 py-1 text-xs"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
