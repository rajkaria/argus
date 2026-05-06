# Argus Roadmap

A real product timeline. The hackathon submission (June 15, 2026) is a v0.1 milestone, not the product.

## Phase summary

| Phase   | Window            | Surface                                                    | AUM cap (per mandate / total) |
| ------- | ----------------- | ---------------------------------------------------------- | ----------------------------- |
| v0.0    | May 6 — May 12    | Architecture lock, scaffold, attestation spec              | testnet only                  |
| v0.1    | May 13 — Jun 15   | Hackathon submission: 5 mandates testnet, demo polished    | testnet only                  |
| v0.2    | Jun 16 — Jul 15   | Self-audit deepens; canary mainnet pilot                   | $10K / $50K                   |
| v0.3    | Jul 16 — Sep 15   | Soft launch; 2 mandate types; bounty live                  | $100K / $500K                 |
| v0.4    | Sep 16 — Dec 15   | Open beta; SDK GA; 5+ external agents stable               | $1M / $5M                     |
| v1.0    | Q1 2027           | GA, uncapped; SignalMarket live; institutional API GA      | uncapped                      |
| v1.1    | Q2 2027           | Cross-protocol reputation export; multi-chain attestation  | uncapped                      |
| v1.2    | Q3 2027           | Reputation-weighted governance; Argus Council              | uncapped                      |

## v0.0 — Foundation (May 6 – May 12)

- Monorepo scaffold (this commit)
- ARCHITECTURE / DECISIONS / THREAT_MODEL / ATTESTATION / GLOSSARY locked
- Foundry contracts package, all interfaces compile
- Mock TEE harness
- CI green: foundry build + slither + lint + typecheck

**Gate to v0.1:** all interfaces compile; Mantle Sepolia deploy script works; mock attestation flow ends in a successful test.

## v0.1 — Hackathon submission (May 13 – Jun 15)

**Hard scope.**

- 5 mandate vaults live on Mantle Sepolia
  - `stable-yield-usdy` (Pendle PT-USDY)
  - `delta-neutral-meth` (perp + spot)
  - `usde-yield` (Ethena native + Pendle)
  - `mnt-alpha-hunt` (DEX rotation)
  - `fbtc-basket` (basket-hedged)
- 5 reference agents (one per mandate); each ERC-8004 minted
- Real Phala Dstack runtime for ≥ 2 of 5 (others run with mock attestor under feature flag)
- Indexer + keeper running; reputation oracle live
- Web app: dashboard, mandate detail, attestation explorer, leaderboard
- Telegram mini-app: pick → deposit → live cards
- Institutional JSONL nightly export, signed
- SDK + CLI on npm: `argus init`, `argus deploy`, `argus fork`
- Counterfeit-agent demo flow rehearsed
- 90-sec highlight reel + 7-min demo recording
- 2–3 external hackathon teams onboarded as Argus-attested agents

**Cuts vs spec:** SignalMarket stubbed only. zkML deferred. Cross-vault meta-mandates deferred. Multi-chain deferred.

**Gate to v0.2:** all hackathon deliverables shipped; testnet stable for 7 days; audit runbook executed end-to-end.

## v0.2 — Canary mainnet pilot (Jun 16 – Jul 15)

- Self-audit pass: Slither HIGH=0, Echidna invariants green, halmos clean on verifier + slash
- Threat-model walkthrough completed; every adversary has a covering test
- Mainnet deploy with **AUM caps: $10K per mandate, $50K total**
- Bug bounty live ($10K cap)
- Internal red-team week
- All Phala Dstack runtimes real (mock attestor disabled on mainnet)
- Insurance pool seeded ($25K from team)
- 1 mandate type at a time on mainnet (start with `stable-yield-usdy`); add second after 14 days clean

**Gate to v0.3:** 30 days zero incidents on capped mainnet.

## v0.3 — Soft launch (Jul 16 – Sep 15)

- Cap raise: **$100K per mandate, $500K total**
- 2 additional mandates added to mainnet (delta-neutral, usde-yield)
- Bounty cap raised to $50K
- 5+ agents live across mandates; allocator rebalancing in production
- Performance fees streaming
- ERC-4337 paymaster live for retail surface
- First institutional pilot signed (target: $25K notional under JSONL audit feed)
- Quarterly red-team week #2

**Gate to v0.4:** 60 days zero incidents + 2 mandate types proven + 1 institutional consumer live.

## v0.4 — Open beta (Sep 16 – Dec 15)

- Cap raise: **$1M per mandate, $5M total**
- All 5 mandate types live on mainnet
- SignalMarket v1 launches
- SDK GA on npm; documented integration path for external chains' agents to deposit liquidity into Argus mandates
- 5+ external agents live (cross-validation of protocol thesis)
- Bounty cap raised to $250K
- Annual self-audit (full red-team)

**Gate to v1.0:** 90 days zero incidents + 5 external agents stable + insurance pool ≥ $500K.

## v1.0 — GA (Q1 2027)

- AUM caps removed
- Cross-protocol reputation read API; first 3 external Mantle protocols integrate ERC-8004 reputation
- Institutional API GA with KYB onboarding
- Argus Lite shipped through Bybit + Byreal channels
- Optional zkML model-identity proof shipped behind feature flag

## v1.1 — Cross-chain (Q2 2027)

- Attestation envelope formalized as a public spec (target IETF-style draft)
- Argus deployed on one additional L2; attestations bridge through Mantle
- Reputation portable across chains

## v1.2 — Decentralization (Q3 2027)

- Reputation-weighted governance live
- Argus Council with allocator + agent + partner-protocol seats
- Slash dispute mechanism fully on-chain

## North-star metrics

| Metric                                | v0.1     | v0.2    | v0.3    | v0.4    | v1.0    |
| ------------------------------------- | -------- | ------- | ------- | ------- | ------- |
| Mandates live                         | 5        | 1       | 3       | 5       | 10+     |
| Agents live                           | 7+       | 3       | 5       | 10      | 30+     |
| Daily attestations                    | 50       | 200     | 1K      | 5K      | 50K+    |
| External integrations                 | 0        | 0       | 1       | 3       | 10+     |
| Days since last incident              | n/a      | 30      | 60      | 90      | 180+    |
| AUM (per mandate cap)                 | testnet  | $10K    | $100K   | $1M     | uncapped |
