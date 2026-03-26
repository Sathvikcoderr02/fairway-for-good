import { getHomeSnapshot } from "@/lib/platform-data";

export default async function Home() {
  const snapshot = await getHomeSnapshot();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6 md:py-10">
      <section className="glass-hero p-6 md:p-10">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div className="space-y-5">
            <span className="inline-flex rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs tracking-wide text-teal-200">
              Golf x Charity x Rewards
            </span>
            <h1 className="text-3xl font-semibold leading-tight md:text-5xl">
              Win every month.
              <br />
              Change lives every swing.
            </h1>
            <p className="max-w-xl text-sm text-zinc-300 md:text-base">
              Subscribe, enter your latest 5 Stableford scores, and join monthly draws while a portion of every plan
              funds your chosen charity.
            </p>
            <p className="text-sm text-zinc-400">Use the header navigation to register, login, donate, and explore charities.</p>
          </div>
          <div className="surface-card grid grid-cols-2 gap-3 p-4">
            {[
              { label: "Monthly Draw", value: "Live" },
              { label: "Jackpot Pool", value: "40%" },
              { label: "Charity Min", value: "10%" },
              { label: "Community", value: `${snapshot.users} users` },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                <p className="text-xs text-zinc-400">{item.label}</p>
                <p className="mt-2 text-lg font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <article className="surface-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your Impact Journey</h2>
            <span className="rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs text-teal-200">
              Live Progress
            </span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              { title: "Play", description: "Submit your latest 5 Stableford scores.", tone: "from-teal-500/15 to-transparent" },
              { title: "Compete", description: "Enter monthly 5/4/3 match reward draws.", tone: "from-amber-400/15 to-transparent" },
              { title: "Give", description: "A fixed share supports your chosen charity.", tone: "from-emerald-500/15 to-transparent" },
            ].map((item, index) => (
              <div
                key={item.title}
                className={`rounded-xl border border-zinc-800 bg-gradient-to-br ${item.tone} p-4`}
              >
                <p className="text-xs text-zinc-400">Stage {index + 1}</p>
                <h3 className="mt-2 text-base font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-zinc-300">{item.description}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="surface-card p-6">
          <h2 className="text-lg font-semibold">Impact Pulse</h2>
          <div className="mt-4 space-y-3">
            {[
              { label: "Charity Contributions This Month", value: `$${snapshot.stats.charityContribution}`, color: "text-teal-300" },
              { label: "Winners Paid So Far", value: `${snapshot.stats.paidWinners}`, color: "text-amber-300" },
              { label: "Active Subscribers", value: `${snapshot.stats.activeSubscribers}`, color: "text-emerald-300" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                <p className="text-xs text-zinc-400">{stat.label}</p>
                <p className={`mt-1 text-xl font-semibold ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="surface-card p-6">
          <p className="text-xs text-teal-300">Featured Cause</p>
          <h3 className="mt-2 text-xl font-semibold">{snapshot.featured.name}</h3>
          <p className="mt-2 text-sm text-zinc-300">
            {snapshot.featured.description}
          </p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-500" style={{ width: `${snapshot.featured.progressPercent}%` }} />
          </div>
          <p className="mt-2 text-xs text-zinc-400">{snapshot.featured.progressPercent}% of monthly target reached</p>
        </article>

        <article className="surface-card p-6">
          <h3 className="text-lg font-semibold">Platform Highlights</h3>
          <ul className="mt-3 space-y-2 text-sm text-zinc-300">
            <li className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2">Subscriber dashboard with score, winnings, and charity modules</li>
            <li className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2">Admin center for draw publishing, verification, and payouts</li>
            <li className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2">Secure subscription lifecycle with monthly reward engine</li>
          </ul>
        </article>
      </section>
    </main>
  );
}
