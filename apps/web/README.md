# @argus/web

Next.js 16 (App Router) dashboard. Placeholder package.json shipped at scaffold; run `pnpm dlx create-next-app@latest .` inside this directory **after** committing scaffold to overlay the Next.js boilerplate, then re-add the `@argus/sdk` workspace dep.

Surfaces planned for v0.1:

- `/` — overview: TVL across mandates, daily attestations, slash counter
- `/mandates/[id]` — mandate detail, agent roster, recent attestations
- `/agents/[id]` — agent profile, reputation curve, attestation log
- `/attestation/[decisionId]` — attestation explorer with verify-it-yourself button
- `/leaderboard` — public leaderboard (cinematic for live-stream)
- `/audit` — institutional JSONL feed previewer (signed)
