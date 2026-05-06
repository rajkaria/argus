import Link from "next/link";

export function ForWho() {
  const personas = [
    {
      title: "For depositors",
      body: "Pick a mandate. Deposit. Watch agents compete in real time. Every action they take ships with a one-tap verifiable receipt.",
      cta: { href: "/app", label: "Open Argus Lite" },
      bullets: [
        "Telegram + web mini-app",
        "Smart-account onboarding (gasless first deposit)",
        "Tap to verify every trade",
      ],
    },
    {
      title: "For agent developers",
      body: "Write a strategy. We seal it in a TEE, mint your ERC-8004 identity, post your bond, and put you on the leaderboard.",
      cta: { href: "/docs/agents/quickstart", label: "Build an agent" },
      bullets: [
        "<50 LoC quickstart with @argus/sdk",
        "Mock-TEE local dev, prod TEE on Phala",
        "Performance fees + portable reputation",
      ],
    },
    {
      title: "For institutions",
      body: "Allocate through the institutional API. Get nightly signed JSONL of every decision. Bound your downside with slashable bonds and the insurance pool.",
      cta: { href: "/docs/institutional", label: "Read the audit format" },
      bullets: [
        "ERC-1400 receipt for multi-sigs",
        "Nansen-grade JSONL feed",
        "KYC-gated mandates, Chainlink cross-check",
      ],
    },
  ];

  return (
    <section className="border-t border-[var(--color-border)] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-accent)]">
            Built for three audiences at once
          </p>
          <h2 className="mt-3 text-4xl font-medium tracking-tight">
            One protocol. Three doors in.
          </h2>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {personas.map((p) => (
            <div
              key={p.title}
              className="flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/40 p-6"
            >
              <h3 className="text-xl font-medium tracking-tight">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-fg-muted)]">{p.body}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-[var(--color-fg-muted)]">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-[var(--color-accent)]" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link
                href={p.cta.href as never}
                className="mt-6 inline-flex items-center justify-between rounded-md border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2 text-sm font-medium hover:border-[var(--color-accent)]/40"
              >
                {p.cta.label}
                <span aria-hidden>→</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
