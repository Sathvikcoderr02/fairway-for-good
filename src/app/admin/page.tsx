import { getAdminOverview } from "@/lib/platform-data";
import { AdminDrawConsole } from "@/components/admin-draw-console";
import { AdminCharityManager } from "@/components/admin-charity-manager";
import { AdminWinnersPayouts } from "@/components/admin-winners-payouts";
import { LogoutButton } from "@/components/logout-button";

export default async function AdminPage() {
  const data = await getAdminOverview();

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 md:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <LogoutButton />
      </div>
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Users", value: data.users.total },
          { label: "Active Subscribers", value: data.users.activeSubscribers },
          { label: "Prize Pool", value: `$${Math.round(data.pools.totalPool)}` },
          { label: "Charity Total", value: `$${data.charityContributionTotal}` },
        ].map((item) => (
          <article key={item.label} className="surface-card p-5">
            <p className="text-sm text-zinc-400">{item.label}</p>
            <h2 className="mt-2 text-xl font-semibold text-teal-300">{item.value}</h2>
          </article>
        ))}
      </section>
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          "User Management",
          "Subscription Controls",
          "Draw Simulations",
          "Draw Publishing",
          "Charity Directory Management",
          "Winner Proof Verification",
          "Payout Marking",
          "Reports & Analytics",
        ].map((module) => (
          <article key={module} className="surface-card p-5">
            <h2 className="font-medium">{module}</h2>
            <p className="mt-2 text-sm text-zinc-400">Configured per PRD and ready for backend wiring.</p>
          </article>
        ))}
      </section>
      <AdminDrawConsole />
      <AdminCharityManager />
      <AdminWinnersPayouts />
    </main>
  );
}
