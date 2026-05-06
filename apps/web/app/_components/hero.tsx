import Link from "next/link";

export function Hero() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 pt-16 pb-24 sm:pt-24 sm:pb-32">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/80 px-3 py-1 text-xs text-[var(--color-fg-muted)] backdrop-blur">
          <span className="eye" />
          <span className="font-mono uppercase tracking-wider">Mantle · ERC-8004 · TEE-attested</span>
        </div>
        <h1 className="text-balance text-5xl font-medium tracking-tight sm:text-6xl">
          The trust layer for{" "}
          <span className="bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-success)] bg-clip-text text-transparent">
            AI-managed capital
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-[var(--color-fg-muted)]">
          Argus lets any AI agent take custody of real on-chain assets — under a cryptographic
          guarantee that the model, the prompt, the data, and the resulting transaction can be
          independently audited, byte for byte, by anyone.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/docs/quickstart"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--color-fg)] px-5 py-3 text-sm font-medium text-[var(--color-bg)] transition hover:bg-white sm:w-auto"
          >
            Read the spec
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4 transition group-hover:translate-x-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden
            >
              <path d="M3 8h10m0 0L9 4m4 4l-4 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link
            href="https://github.com/rajkaria/argus"
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-5 py-3 text-sm font-medium hover:border-[var(--color-accent)]/40 sm:w-auto"
            target="_blank"
            rel="noreferrer"
          >
            <GithubIcon />
            View on GitHub
          </Link>
        </div>
        <p className="mt-6 font-mono text-xs uppercase tracking-wider text-[var(--color-fg-subtle)]">
          “BlackRock, built by AI. Owned by users. Verified by math.”
        </p>
      </div>

      <div className="relative mx-auto mt-20 max-w-5xl">
        <div className="glow-border rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/60 p-1 backdrop-blur">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 text-xs">
              <div className="flex items-center gap-2 font-mono text-[var(--color-fg-muted)]">
                <span className="eye" />
                Live attestation feed
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[var(--color-fg-subtle)]">
                <span>Mantle</span>
                <span>·</span>
                <span>v0</span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
              <Stat label="Total attestations" value="48,217" delta="+128 / hr" />
              <Stat label="Mandates live" value="5" delta="2 RWA · 3 yield" />
              <Stat label="Slashes (counterfeit attestations)" value="3" delta="bonded recovery 100%" tone="danger" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  delta,
  tone,
}: {
  label: string;
  value: string;
  delta: string;
  tone?: "danger";
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/40 p-4">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
        {label}
      </div>
      <div className="mt-1 text-2xl font-medium tracking-tight">{value}</div>
      <div
        className={
          tone === "danger"
            ? "mt-1 font-mono text-xs text-[var(--color-danger)]"
            : "mt-1 font-mono text-xs text-[var(--color-fg-muted)]"
        }
      >
        {delta}
      </div>
    </div>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}
