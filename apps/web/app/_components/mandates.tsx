const mandates = [
  {
    name: "stable-yield-usdy",
    asset: "USDY",
    band: "4.0–7.0% APY",
    drawdown: "2.0% max",
    venues: ["Pendle"],
    cap: "$10K",
  },
  {
    name: "delta-neutral-meth",
    asset: "mETH",
    band: "6.0–9.0% APY",
    drawdown: "4.0% max",
    venues: ["Aevo", "Merchant Moe"],
    cap: "$10K",
  },
  {
    name: "usde-yield",
    asset: "USDe",
    band: "8.0–15.0% APY",
    drawdown: "3.0% max",
    venues: ["Ethena", "Pendle"],
    cap: "$10K",
  },
  {
    name: "mnt-alpha-hunt",
    asset: "MNT",
    band: "15–50% APY",
    drawdown: "15% max",
    venues: ["Merchant Moe", "Agni", "INIT"],
    cap: "$10K",
  },
  {
    name: "fbtc-basket",
    asset: "fBTC",
    band: "4.0–12.0% APY",
    drawdown: "5.0% max",
    venues: ["Merchant Moe", "Pendle"],
    cap: "$10K",
  },
];

export function Mandates() {
  return (
    <section id="mandates" className="border-t border-[var(--color-border)] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-accent)]">
            Reference mandates
          </p>
          <h2 className="mt-3 text-4xl font-medium tracking-tight">Five live mandates at v0.1</h2>
          <p className="mt-4 text-[var(--color-fg-muted)]">
            Conservative caps during the self-audit phase. Caps lift on a public schedule tied to
            zero-incident milestones.
          </p>
        </div>

        <div className="mt-14 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/40">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--color-border)] text-left font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
              <tr>
                <th className="px-4 py-3">Mandate</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Target band</th>
                <th className="px-4 py-3">Max drawdown</th>
                <th className="hidden px-4 py-3 md:table-cell">Allowed venues</th>
                <th className="px-4 py-3 text-right">M0 cap</th>
              </tr>
            </thead>
            <tbody>
              {mandates.map((m) => (
                <tr
                  key={m.name}
                  className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg-elevated)]/40"
                >
                  <td className="px-4 py-4 font-mono text-[var(--color-fg)]">{m.name}</td>
                  <td className="px-4 py-4 text-[var(--color-fg)]">{m.asset}</td>
                  <td className="px-4 py-4 text-[var(--color-fg-muted)]">{m.band}</td>
                  <td className="px-4 py-4 text-[var(--color-fg-muted)]">{m.drawdown}</td>
                  <td className="hidden px-4 py-4 text-[var(--color-fg-muted)] md:table-cell">
                    {m.venues.join(" · ")}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-[var(--color-fg)]">{m.cap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-center text-xs font-mono text-[var(--color-fg-subtle)]">
          M0 → M1 → M2 → GA · caps lift after 30 / 60 / 90 incident-free days
        </p>
      </div>
    </section>
  );
}
