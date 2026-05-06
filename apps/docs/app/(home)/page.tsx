import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <h1 className="text-balance text-4xl font-medium tracking-tight sm:text-5xl">
        Argus Docs
      </h1>
      <p className="max-w-xl text-pretty text-fd-muted-foreground">
        Everything you need to understand, integrate, and audit the Verifiable Autonomous Capital
        Protocol.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/docs"
          className="rounded-md bg-fd-primary px-5 py-2.5 text-sm font-medium text-white"
        >
          Read the docs
        </Link>
        <Link
          href="/docs/quickstart"
          className="rounded-md border border-fd-border px-5 py-2.5 text-sm font-medium"
        >
          Quickstart
        </Link>
      </div>
    </main>
  );
}
