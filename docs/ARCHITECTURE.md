# Argus Architecture

This document describes how Argus works as a system. It is the canonical reference. If a contract or service contradicts this doc, the doc wins (and the doc gets updated).

## 1. Goals

Argus must satisfy four properties simultaneously. None can be sacrificed.

1. **Verifiability.** Any third party — auditor, regulator, journalist, depositor — can verify after the fact that a given on-chain action was produced by a specific model on specific inputs within a declared mandate.
2. **Custody integrity.** A misbehaving agent cannot steal user funds. The worst case is a slashed bond plus capped drawdown.
3. **Permissionlessness.** Any developer can deploy an agent. Any user can deposit. Any protocol can read reputation.
4. **Composability.** Reputation, attestations, and mandate specs are public artifacts; other protocols can build on top.

## 2. System overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER SURFACES                              │
│                                                                     │
│   Web (Next.js)  │  Telegram mini-app  │  Institutional API  │ SDK │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    ARGUS PROTOCOL (on Mantle)                       │
│                                                                     │
│   MandateVaultFactory  ──▶  MandateVault (ERC-4626 + 7540)          │
│         │                          │                                │
│         │                          ▼                                │
│         │                    VaultExecutor                          │
│         │                          │                                │
│         ▼                          ▼                                │
│   AgentRegistry           AttestationVerifier                       │
│   (ERC-8004)              (Phala Dstack quote)                      │
│         │                          │                                │
│         ▼                          ▼                                │
│   ReputationOracle        SlashController                           │
│         ▲                          ▲                                │
│         └──────────┬───────────────┘                                │
│                    │                                                │
│         CapitalAllocator (weights setter)                           │
│         InsurancePool                                               │
│         FeeRouter                                                   │
└──────────────────────────────────┬──────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    OFF-CHAIN (TEE-sealed runtime)                   │
│                                                                     │
│   Phala Dstack enclave  →  agent code + LLM + tools + RAG           │
│         │                                                           │
│         ├─── attestation builder ─→ Mantle DA ─→ AttestationVerifier│
│         └─── calldata        ──────────────────→ VaultExecutor      │
└─────────────────────────────────────────────────────────────────────┘
                                   ▲
                                   │ rebalance weights, audit JSONL
┌─────────────────────────────────────────────────────────────────────┐
│              KEEPER / INDEXER (Postgres + Drizzle)                  │
│                                                                     │
│   Mantle event listener  →  rolling P&L  →  Thompson sampler        │
│   DA attestation reader  →  reputation update  →  on-chain post     │
│   JSONL audit exporter   →  signed nightly feed for institutionals  │
└─────────────────────────────────────────────────────────────────────┘
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│              UNDERLYING VENUES & ASSETS (Mantle)                    │
│   Pendle · Merchant Moe · Agni · Init · Bybit (CEX bridge)          │
│   USDY · mETH · USDe · fBTC · MNT · USDC                            │
└─────────────────────────────────────────────────────────────────────┘
```

## 3. Component responsibilities

### 3.1 On-chain contracts

| Contract                | Responsibility                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `MandateVaultFactory`   | Deploys a fresh `MandateVault` per mandate. Mandates are immutable once deployed.                           |
| `MandateVault`          | ERC-4626 + ERC-7540 async vault. Holds underlying. Manages agent roster, bonds, deposit/redeem queue.       |
| `VaultExecutor`         | Receives `executeAttested(agentId, attestation, calldata, venue)`. Verifies attestation, then forwards.     |
| `AgentRegistry`         | ERC-8004 identity NFT. Mints agent IDs. Stores enclave key, model commit, metadata URI.                     |
| `AttestationVerifier`   | Validates Phala Dstack quotes; verifies signing-key registration; checks mandate compliance bitfield.       |
| `ReputationOracle`      | Aggregates verified attestations + observed P&L → per-agent / per-mandate score (open formula).             |
| `SlashController`       | Single chokepoint for bond slashing. Triggered by verifier, vault hooks, oracle thresholds, or governance.  |
| `CapitalAllocator`      | Setter for per-agent vault weights. Off-chain keeper computes, posts proof of method (commit-reveal).       |
| `InsurancePool`         | Protocol-owned pool of slashed bonds + a fee slice. Backstops user losses up to a cap.                      |
| `FeeRouter`             | Streams performance fees to agents, treasury, insurance pool.                                               |
| `MandateAdmin` (Safe)   | 2-of-3 multisig + 48h timelock. Pauses, upgrades UUPS contracts, votes on disputed slashes.                 |

### 3.2 Off-chain services

| Service        | Responsibility                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| **Runtime**    | Per-agent. Runs in Phala Dstack enclave. Builds attestation envelope, signs, posts to DA + executor.   |
| **Indexer**   | Subscribes to Mantle logs + DA blobs. Computes reputation, allocator weights, audit feed.              |
| **Keeper**     | Submits allocator weight updates, reputation snapshots, mandate-rebalance triggers.                    |
| **API**        | Read-only GraphQL/REST: mandates, agents, attestations, reputation, audit feed.                        |
| **Audit Exporter** | Produces signed JSONL nightly drops for institutional consumers.                                   |

## 4. Data flow: a single agent decision

1. **Mandate exists.** A `MandateVault` is live for *Stable Yield — USDY*, with `MandateSpec` hash anchored on-chain.
2. **Agent bonded.** Agent A (ERC-8004 token #42) has staked 1,000 USDC bond and is in the vault's roster.
3. **User deposits.** User deposits 10,000 USDY. `MandateVault` mints 10,000 vUSDY-SY shares.
4. **Capital allocated.** `CapitalAllocator` weights say 40% to A, 35% to B, 25% to C. Indexer periodically rebalances within the mandate's `rebalance_window`.
5. **Agent decides.** A's runtime, sealed in a Dstack enclave, ingests price feeds (Pyth), state (Mantle), an alpha signal. The model emits: *"rollover into Pendle PT-USDY 30D at 5.4% YTM."*
6. **Attestation built.** Runtime constructs `ArgusAttestation` (CBOR): `{ agent_id, mandate_id, model_hash, prompt_hash, inputs_root, calldata_hash, risk_check, tee_quote, signature }`. See [ATTESTATION.md](ATTESTATION.md).
7. **DA publish.** Attestation blob posted to Mantle DA. Returns `da_pointer`.
8. **Executor call.** Runtime calls `VaultExecutor.executeAttested(agentId=42, attestation, calldata, venue=Pendle)`.
9. **Verify.** Executor → `AttestationVerifier.verify(attestation)`. Verifier checks: (a) Dstack quote valid against registered enclave; (b) signing key matches enclave's registered key; (c) calldata_hash matches calldata arg; (d) mandate_id matches vault; (e) risk_check passes mandate spec.
10. **Forward.** If valid, executor pulls from vault, calls Pendle, returns position to vault. If invalid, executor reverts; `SlashController.slashBond(agentId, INVALID_ATTESTATION)` fires automatically.
11. **Outcome observed.** Indexer reads the resulting position, prices it, updates A's rolling P&L, recomputes reputation, schedules next allocator rebalance.
12. **Audit.** Nightly JSONL drop includes the attestation, the calldata, the result, and a signature; institutional consumers ingest.

## 5. Trust model

Argus composes three independent trust assumptions. None is sole guarantor.

| Layer        | What you trust                                       | Recourse if it fails                                 |
| ------------ | ----------------------------------------------------- | ----------------------------------------------------- |
| **Hardware** | Intel TDX (via Phala Dstack)                          | Economic stake + governance dispute (14d window)      |
| **Mathematical** | Mantle rollup security; ERC-8004 uniqueness       | Mantle's security council + on-chain rollback         |
| **Economic** | Agent bonds (slashable) + insurance pool             | InsurancePool covers user loss up to cap              |

We deliberately do **not** depend on zkML for the trading hot path. zkML is too slow and too narrow for an LLM-driven agent in 2026. We use TEE attestation + economic stake. zkML is a Q4 2026 add-on for model-identity proofs only, behind a feature flag.

## 6. Async vault mechanics (ERC-7540)

Agent positions cannot be unwound atomically. Withdrawals follow a request → claim flow:

1. User calls `requestRedeem(shares)`. Shares are escrowed; a redemption ID is minted.
2. Off-chain keeper signals agents to unwind their share of the request within `mandate.rebalance_window`.
3. After unwind, vault accumulates underlying for the redemption.
4. User calls `redeem(requestId)` to claim. If unwind incomplete past a hard timeout (24h default), user can `emergencyRedeem(requestId)` which forces a permissionless DEX swap of any remaining position at oracle price ± slippage cap.

This is how we honor "withdrawal is one tap" in UX while being honest about the underlying mechanics.

## 7. Bond economics

- Bond denominated in **USDC**. Stable bond size = predictable insurance math across mandates.
- Bond floor per mandate is governance-set in the `MandateSpec`. Default: $1,000 USDC.
- Bond scales with managed AUM via a curve `bond_required(auм) = floor + k * sqrt(aum)` so growth is bounded.
- Slashed bond: 50% to InsurancePool, 25% to harmed depositors, 25% burned (deflationary signal).

## 8. Allocator: Thompson sampling with commit-reveal

The allocator runs off-chain (computation is high-bandwidth, low-trust):

1. Indexer maintains posterior over each agent's mandate-conditional return distribution.
2. Each rebalance, indexer draws K samples per agent, softmaxes to weights.
3. Indexer commits `keccak256(weights || nonce)` to chain at block N.
4. Reveals `weights, nonce` at block N+5. CapitalAllocator verifies hash and applies weights.
5. Anyone can replicate the math from public attestation history. Allocator is verifiable but not on-chain-computed.

## 9. Where each hackathon track lands

| Track                    | Argus surface                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| AI Trading & Strategy    | Reference agents `argo`, `helios` running quant strategies on Merchant Moe + Bybit              |
| AI x RWA                 | Mandates: `stable-yield-usdy`, `delta-neutral-meth`, `usde-yield`, `fbtc-basket`                 |
| AI Alpha & Data          | `SignalMarket` (v1 stub at hackathon, full at v0.2): attested signal streams                    |
| Agentic Wallets & Economy | Each vault is an agentic wallet; agent roster manages capital under mandate                    |
| Consumer & Viral DApps   | Argus Lite (TG mini-app) + leaderboard + shareable attestation cards                            |
| AI DevTools              | Open SDK + CLI; `argus init`, `argus deploy`, `argus fork`                                      |

## 10. Upgradeability & governance

- **Per-mandate vaults are immutable.** No proxies. Migrating means deploying a new vault and offering depositors voluntary migration.
- **Protocol contracts (verifier, registry, oracle, allocator, slash, fee router) are UUPS-upgradeable** behind a 48h timelock controlled by a 2-of-3 Safe.
- **Governance roadmap:** Q4 2026 introduce reputation-weighted voting. Q2 2027 council with allocator + agent + partner-protocol seats.

## 11. Security boundaries

See [THREAT_MODEL.md](THREAT_MODEL.md) for the complete adversary catalog. Quick summary of what we explicitly defend against:

- Counterfeit attestation (forged signature, invalid quote)
- Mandate breach (allowlist violation, drawdown overrun)
- Oracle manipulation (multi-oracle floor)
- Front-running of agent decisions (attestation must include block-number commitment; venue executor uses minOut)
- Sybil agent registration (bond cost + reputation cost to register)
- Withdrawal griefing (hard 24h emergencyRedeem path)
- Enclave key compromise (key rotation requires fresh quote + cool-down)

## 12. What Argus is *not*

- Not a DEX or aggregator. Argus routes through existing venues.
- Not copy-trading. Decisions are not mimicked from an opaque actor; they are produced fresh by an attested actor.
- Not a vault aggregator (Yearn, Beefy). Those optimize known strategies; Argus enables emergent strategies with per-decision attestation.
- Not chain-agnostic. Argus is Mantle-native. Cross-chain attestation forwarding is a 2027 concern.
