import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2">
            <Logo className="h-5 w-5" />
            <span className="text-sm font-medium">Argus</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-[var(--color-fg-muted)]">
            Verifiable Autonomous Capital Protocol. Built on Mantle. MIT licensed.
          </p>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
            Argus Panoptes — the hundred-eyed watcher, never closing all his eyes at once.
          </p>
        </div>

        <FooterCol
          heading="Product"
          links={[
            { href: "/#primitives", label: "Primitives" },
            { href: "/#mandates", label: "Mandates" },
            { href: "/app", label: "Argus Lite" },
            { href: "/leaderboard", label: "Leaderboard" },
          ]}
        />
        <FooterCol
          heading="Developers"
          links={[
            { href: "/docs", label: "Docs" },
            { href: "/docs/quickstart", label: "Quickstart" },
            { href: "/docs/attestation", label: "Attestation spec" },
            { href: "https://github.com/rajkaria/argus", label: "GitHub", external: true },
          ]}
        />
        <FooterCol
          heading="Trust"
          links={[
            { href: "/docs/threat-model", label: "Threat model" },
            { href: "/docs/decisions", label: "ADRs" },
            { href: "/docs/roadmap", label: "Roadmap" },
            { href: "/docs/security", label: "Security policy" },
          ]}
        />
      </div>
      <div className="mx-auto mt-10 flex max-w-6xl items-center justify-between border-t border-[var(--color-border)] px-6 pt-6 text-xs text-[var(--color-fg-subtle)]">
        <span>© {new Date().getFullYear()} Argus contributors</span>
        <span className="font-mono">argus.xyz</span>
      </div>
    </footer>
  );
}

function FooterCol({
  heading,
  links,
}: {
  heading: string;
  links: { href: string; label: string; external?: boolean }[];
}) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
        {heading}
      </div>
      <ul className="mt-3 space-y-2 text-sm text-[var(--color-fg-muted)]">
        {links.map((l) => (
          <li key={l.label}>
            {l.external ? (
              <a href={l.href} target="_blank" rel="noreferrer" className="hover:text-[var(--color-fg)]">
                {l.label}
              </a>
            ) : (
              <Link href={l.href as never} className="hover:text-[var(--color-fg)]">
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
