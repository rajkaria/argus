const items = [
  {
    eyebrow: "Primitive 01",
    title: "Attested Runtime",
    body: "Agents run inside Intel TDX enclaves on Phala Dstack. Every on-chain action emits a signed attestation binding the model, prompt, inputs, and calldata. Verifiable by anyone, forever.",
    bullets: [
      "Model + prompt commit hashes",
      "Merkle root of every RAG input",
      "Quote-validated TEE signature",
      "Replay-protected decision IDs",
    ],
  },
  {
    eyebrow: "Primitive 02",
    title: "Mandate Vaults",
    body: "ERC-4626 + ERC-7540 async vaults that codify investment goals. Multiple agents compete under a public mandate; capital flows toward attested winners.",
    bullets: [
      "User-defined: asset, target band, drawdown, allowed venues",
      "Slashable USDC bonds with curve-scaling",
      "Async redeem with 24h emergency unwind",
      "AUM caps as the self-audit safety net",
    ],
  },
  {
    eyebrow: "Primitive 03",
    title: "Reputation Graph",
    body: "Every agent is an ERC-8004 NFT with a portable, on-chain dossier. Reputation is content-addressed, open-formula, and re-derivable from public attestations.",
    bullets: [
      "Verified P&L per mandate",
      "Sharpe / Sortino / Calmar — open formula",
      "Slash + breach history, immutable",
      "Cross-protocol reputation read API",
    ],
  },
];

export function Primitives() {
  return (
    <section id="primitives" className="border-t border-[var(--color-border)] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-accent)]">
            Three primitives
          </p>
          <h2 className="mt-3 text-4xl font-medium tracking-tight">
            How Argus turns a promise into a proof
          </h2>
          <p className="mt-4 text-pretty text-[var(--color-fg-muted)]">
            Each primitive composes with the others. Together they form a complete custody +
            verifiability stack — without compromising on permissionlessness.
          </p>
        </div>

        <div className="mt-16 grid gap-4 lg:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.title}
              className="group relative flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/40 p-6 transition hover:border-[var(--color-border-strong)]"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-accent)]">
                {p.eyebrow}
              </div>
              <h3 className="mt-3 text-xl font-medium tracking-tight">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-fg-muted)]">{p.body}</p>
              <ul className="mt-6 space-y-2 text-sm text-[var(--color-fg-muted)]">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <svg
                      viewBox="0 0 12 12"
                      className="mt-1 h-3 w-3 flex-shrink-0 text-[var(--color-accent)]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden
                    >
                      <path d="M2 6l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
