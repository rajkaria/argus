import Link from "next/link";
import { Logo } from "./logo";

export function Nav() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--color-border)] bg-[color-mix(in_oklab,var(--color-bg)_85%,transparent)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-[15px] font-medium tracking-tight">
          <Logo className="h-6 w-6" />
          <span>Argus</span>
          <span className="rounded-md bg-[var(--color-bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
            v0
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-[var(--color-fg-muted)] md:flex">
          <Link href="/#primitives" className="hover:text-[var(--color-fg)]">
            Primitives
          </Link>
          <Link href="/#mandates" className="hover:text-[var(--color-fg)]">
            Mandates
          </Link>
          <Link href="/docs" className="hover:text-[var(--color-fg)]">
            Docs
          </Link>
          <Link
            href="https://github.com/rajkaria/argus"
            className="hover:text-[var(--color-fg)]"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/docs/quickstart"
            className="hidden rounded-md border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-sm hover:border-[var(--color-accent)]/40 md:inline-block"
          >
            Quickstart
          </Link>
          <Link
            href="/app"
            className="rounded-md bg-[var(--color-fg)] px-3 py-1.5 text-sm font-medium text-[var(--color-bg)] hover:bg-white"
          >
            Open app
          </Link>
        </div>
      </div>
    </header>
  );
}
