import { getUserDashboard } from "@/lib/platform-data";
import { getSessionUser } from "@/lib/authorization";
import { LogoutButton } from "@/components/logout-button";
import { WinnerProofSubmit } from "@/components/winner-proof-submit";

export default async function DashboardPage() {
  const user = await getSessionUser();
  const data = await getUserDashboard(user.userId);
  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 md:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Subscriber Dashboard</h1>
        <LogoutButton />
      </div>
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Subscription", value: `${data.subscription.status} · Renews ${data.subscription.renewalDate}` },
          { title: "Chosen Charity", value: `${data.charity.name} (${data.charity.contributionPercent}%)` },
          { title: "Draw Participation", value: `${data.participation.totalDraws} total · ${data.participation.upcoming} upcoming` },
          { title: "Total Winnings", value: `$${data.winnings.totalWon}` },
          { title: "Payout Status", value: `${data.winnings.pendingPayouts} Pending · ${data.winnings.paidPayouts} Paid` },
        ].map((card) => (
          <article key={card.title} className="surface-card p-5">
            <p className="text-sm text-zinc-400">{card.title}</p>
            <p className="mt-2 font-medium">{card.value}</p>
          </article>
        ))}
      </section>

      <section className="surface-card p-5">
        <h2 className="text-lg font-semibold">Last 5 Stableford Scores</h2>
        <div className="mt-3 grid gap-2">
          {data.scores.map((item) => (
            <div key={`${item.playedAt}-${item.score}`} className="flex items-center justify-between rounded-lg border border-zinc-800 p-3">
              <p>{item.playedAt}</p>
              <p className="text-teal-300">{item.score}</p>
            </div>
          ))}
        </div>
      </section>
      <WinnerProofSubmit />
    </main>
  );
}
