"use client";

import { useEffect, useMemo, useState } from "react";

interface Charity {
  id: string;
  name: string;
  description?: string;
  events?: string;
  is_featured?: boolean;
}

export default function CharitiesPage() {
  const [query, setQuery] = useState("");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [charities, setCharities] = useState<Charity[]>([]);

  useEffect(() => {
    fetch("/api/charities")
      .then((res) => res.json())
      .then((data: { charities?: Charity[] }) => setCharities(data.charities ?? []))
      .catch(() => setCharities([]));
  }, []);

  const filtered = useMemo(() => {
    return charities.filter((charity) => {
      const matchesQuery = `${charity.name} ${charity.description ?? ""} ${charity.events ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesFeatured = !onlyFeatured || charity.is_featured;
      return matchesQuery && matchesFeatured;
    });
  }, [charities, onlyFeatured, query]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 md:px-6">
      <h1 className="text-2xl font-semibold">Charity Directory</h1>
      <p className="text-sm text-zinc-300">Search, filter, and select your preferred charity at signup.</p>
      <section className="surface-card grid gap-3 p-4 md:grid-cols-[1fr_auto]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search charities, causes, events..."
          className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm"
        />
        <label className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm">
          <input type="checkbox" checked={onlyFeatured} onChange={(e) => setOnlyFeatured(e.target.checked)} />
          Featured only
        </label>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {filtered.map((charity) => (
          <article key={charity.id} className="surface-card p-5">
            <h2 className="font-medium">{charity.name}</h2>
            {charity.is_featured ? <p className="mt-2 text-xs text-teal-300">Featured</p> : null}
            <p className="mt-2 text-sm text-zinc-400">{charity.description ?? "No description yet."}</p>
            <p className="mt-1 text-sm text-zinc-300">{charity.events ?? "No upcoming events listed."}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
