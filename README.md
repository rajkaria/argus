# Argus

**The Verifiable Autonomous Capital Protocol.**
*BlackRock, built by AI. Owned by users. Verified by math.*

Argus is a permissionless protocol on [Mantle](https://mantle.xyz) where any user can deposit assets into a **Mandate Vault** under a public investment goal — and competing AI agents take custody, execute strategies, and prove every decision. Each on-chain action carries a cryptographic attestation that binds the model, the prompt, the inputs, and the resulting calldata. Anyone can verify, any time, that a given trade was produced by a specific model on specific data within the mandate's risk bounds.

## What's in this repo

```
argus/
├── packages/
│   ├── contracts/     Foundry — Solidity 0.8.27, ERC-4626 vaults, ERC-8004 registry,
│   │                  attestation verifier, slash controller, vault executor
│   ├── sdk/           TypeScript SDK — agent deployment, vault interaction,
│   │                  attestation parsing, replay
│   ├── runtime/       Agent runtime — TEE harness (Phala Dstack), attestation
│   │                  builder, executor client
│   └── indexer/       Off-chain keeper — DA reader, reputation oracle,
│                      Thompson-sampling allocator, JSONL audit export
└── apps/
    ├── web/           Next.js 16 dashboard, leaderboard, attestation explorer
    └── tg/            Telegram mini-app (grammY)
```

## Status

Pre-alpha. Architecture locked, contracts being written. See:

- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — system overview, trust model, data flows
- **[docs/DECISIONS.md](docs/DECISIONS.md)** — ADRs for every load-bearing call
- **[docs/ROADMAP.md](docs/ROADMAP.md)** — milestones from v0 (testnet) through mainnet GA
- **[docs/THREAT_MODEL.md](docs/THREAT_MODEL.md)** — adversaries we defend against, and how
- **[docs/ATTESTATION.md](docs/ATTESTATION.md)** — the attestation envelope spec
- **[docs/GLOSSARY.md](docs/GLOSSARY.md)** — vocabulary

## Quickstart (local dev)

```bash
# prerequisites: Node 20.10+, pnpm 9+, Foundry, Docker
pnpm install
pnpm build
pnpm test
```

## License

MIT. The protocol is meant to become a standard; standards do not get adopted under copyleft.

## Acknowledgements

Built for the [Turing Test Hackathon 2026 · Phase 2: AI Awakening](https://dorahacks.io). The hackathon submission is a v0 milestone; Argus is a long-term protocol.
