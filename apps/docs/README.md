# @argus/docs

Documentation site for the Argus protocol. Built with [Fumadocs](https://fumadocs.vercel.app) — Next.js 15 + MDX + built-in search.

## Local dev

```bash
pnpm install
pnpm --filter @argus/docs dev
# open http://localhost:3001
```

## Authoring

All content lives in `content/docs/*.mdx`. Sidebar order is set in `content/docs/meta.json`. Frontmatter is required:

```yaml
---
title: Page title
description: One-line description shown in search and OG previews.
---
```

Fumadocs MDX components like `<Cards>`, `<Card>`, `<Tabs>`, `<Steps>` are available — see https://fumadocs.vercel.app/docs/ui/components.

## Why Fumadocs

- First-class Next.js App Router integration
- Built-in search (no Algolia API key)
- Type-safe MDX (`.source` generated content collection)
- Light-touch — just MDX with sensible defaults
