# Argus Architecture Decision Records (ADRs)

Each ADR captures one load-bearing decision: the context, the alternatives, the choice, and the cost of being wrong. ADRs are append-only — supersede, don't edit.

---

## ADR-0001: Mantle as primary chain

**Status:** Accepted (2026-05-06).

**Context.** Argus needs a chain with (a) a real RWA catalog, (b) cheap-enough data availability for per-decision attestations, (c) a TradFi distribution narrative, and (d) the ERC-8004 hackathon mandate aligned with our thesis.

**Decision.** Argus is Mantle-native. Cross-chain attestation forwarding is a 2027 concern, not a v0 design constraint.

**Cost of being wrong.** If Mantle DA economics worsen, attestation publishing cost rises. Mitigation: attestation digest (32 bytes) goes on L2; full envelope to DA, with optional fallback to IPFS-anchored Filecoin deals.

---

## ADR-0002: TEE provider — Phala Dstack (primary), Automata DCAP (verifier)

**Status:** Accepted (2026-05-06).

**Context.** We need a Trusted Execution Environment that:
- Runs an LLM-shaped workload (multi-GB image, network egress)
- Produces remote-attestation quotes verifiable on-chain on Mantle
- Has a developer experience that ships in weeks, not months

**Alternatives considered.**

| Option              | Pro                                                      | Con                                                          |
| ------------------- | -------------------------------------------------------- | ------------------------------------------------------------ |
| Bare AWS Nitro      | Mature, cheap                                            | Quote verification on-chain non-trivial; AWS-trust assumption |
| Bare Intel TDX      | Maximum control                                          | DevOps burden too high for solo team                          |
| Marlin Oyster       | Decentralized hosting, Nitro                             | Newer; smaller community; ARM constraints                     |
| **Phala Dstack**    | Mantle-aligned; turnkey TDX; mature SDK                  | Coupled to Phala uptime                                       |
| Automata Network    | Best-in-class DCAP verifier                              | Hosting story weaker than Phala                               |

**Decision.** Phala Dstack as the runtime host (where the agent code actually runs). Automata's DCAP verifier contracts as the on-chain quote validator (or Phala's verifier if it ships first on Mantle). The two pieces are decoupled by an interface (`IAttestationVerifier`); we can swap verifier without touching runtime.

**Cost of being wrong.** Phala outage halts agent execution but does not endanger custody (vaults still own the underlying). Worst case, mandates pause until alternative TEE provider is integrated. Bond is escrowed, no slashing during force majeure.

---

## ADR-0003: Solidity framework — Foundry

**Status:** Accepted (2026-05-06).

**Decision.** Foundry. Solidity 0.8.27. forge-std for testing, halmos / certora-rs for symbolic checks, echidna for property fuzz.

**Why not Hardhat.** Slower, JS toolchain, weaker fuzz. Foundry's native fuzzing is essential given we're self-auditing.

---

## ADR-0004: Vault standard — ERC-4626 + ERC-7540 (async)

**Status:** Accepted (2026-05-06).

**Context.** Agent positions cannot be unwound atomically: a Pendle PT-USDY position takes time to exit; a delta-neutral mETH position needs hedge unwinding. Pure ERC-4626 with synchronous redemptions would either lie about liquidity or strand users.

**Decision.** Implement ERC-4626 share accounting plus ERC-7540 async redemption queue. Synchronous deposit, asynchronous redeem with a hard 24h emergency-redeem fallback (permissionless DEX swap of any remaining position at oracle ± slippage cap).

**Cost of being wrong.** ERC-7540 is newer; tooling support is thinner. Mitigation: keep the redeem flow boring and well-tested; do not lean on ERC-7540 as a marketing primitive.

---

## ADR-0005: Bond denomination — USDC

**Status:** Accepted (2026-05-06).

**Context.** Bond size determines slash economics and insurance backstop. Bond denominated in MNT means bond purchasing power swings with MNT price; an MNT crash mid-dispute could leave depositors under-protected.

**Decision.** Bonds in USDC. Bond floor per mandate: $1,000 USDC. Scaling curve: `bond_required(aum) = floor + k * sqrt(aum)`.

**Cost of being wrong.** USDC is centralized. Mitigation: we accept USDC + USDe + USDY as bond collateral, weighted by haircut.

---

## ADR-0006: Architecture — immutable mandate vaults, UUPS protocol contracts

**Status:** Accepted (2026-05-06).

**Decision.**

- `MandateVault` instances are immutable. Migrating a mandate = deploying a new vault and offering voluntary migration.
- Protocol contracts (`AttestationVerifier`, `AgentRegistry`, `ReputationOracle`, `CapitalAllocator`, `SlashController`, `FeeRouter`) are UUPS-upgradeable behind a 48-hour timelock controlled by a 2-of-3 Safe (`MandateAdmin`).

**Why this split.** Depositors trust the vault they deposited into. Upgrading their vault under their feet is unacceptable. The protocol layer needs upgrade paths because attestation formats, verifier logic, and oracle integrations will evolve.

**Cost of being wrong.** Two parallel governance models. Mitigation: protocol-layer upgrades affect *future* vaults' verifier; existing vaults pin a verifier version at construction.

---

## ADR-0007: Allocator — off-chain Thompson sampling with commit-reveal

**Status:** Accepted (2026-05-06).

**Decision.** The capital allocator runs off-chain in the indexer. Each rebalance: indexer computes weights via Thompson sampling on the agents' attested return distributions; commits `keccak256(weights || nonce)` at block N; reveals `(weights, nonce)` at block ≥ N+5; the on-chain `CapitalAllocator` verifies the commitment and applies. Anyone can replicate the math from public attestation history.

**Why not on-chain.** Thompson sampling on rolling distributions is high-bandwidth, low-trust math. Posting the inputs and outputs (with commit-reveal anti-front-running) gets the same property at a fraction of the gas.

**Cost of being wrong.** Indexer can game the math. Mitigation: math is open, replicable; bond holders can challenge a weight set with a fraud proof (post replicated math + alternative weights, dispute committee resolves).

---

## ADR-0008: Identity — ERC-8004 with content-addressed reputation

**Status:** Accepted (2026-05-06).

**Decision.** Each agent is an ERC-8004 NFT minted by `AgentRegistry`. Metadata URI points to IPFS; reputation snapshots are content-addressed (`bafy…`). The on-chain `ReputationOracle` stores the latest snapshot CID per (agent, mandate) plus the score. Anyone can re-derive reputation from public attestations and verify the CID.

**Cost of being wrong.** IPFS pinning failures. Mitigation: dual-pin via Filecoin deals + protocol-funded pin set.

---

## ADR-0009: License — MIT

**Status:** Accepted (2026-05-06).

**Context.** A protocol that wants to be the *attestation standard* cannot adopt a license that fragments adoption. The moat is the network of reputation, not the source code.

**Decision.** MIT for protocol contracts, SDK, runtime, indexer. Web app uses Apache 2.0 (patent grant for the dashboard branding).

**Cost of being wrong.** Hostile fork. Mitigation: incumbent reputation graph is the network effect; a fork starts at zero attestations.

---

## ADR-0010: Audit posture — self-audit, capped mainnet, transparent rollback

**Status:** Accepted (2026-05-06).

**Context.** External smart-contract audits cost $40K–$300K and take 4–8 weeks. We are shipping a real product on a hackathon-adjacent timeline with a solo-to-small team. External audits are not on the critical path.

**Decision.** We self-audit. The bar is engineering, not budget:

1. **Static analysis in CI.** Slither + 4naly3er + Mythril runs on every PR. CI blocks on findings ≥ HIGH.
2. **Property fuzzing.** Echidna + Foundry invariants for every state-mutating function. Coverage gate: 95% lines, 90% branches.
3. **Symbolic checks.** halmos for the verifier and slash logic.
4. **Fork tests.** Mantle mainnet fork tests for every venue adapter.
5. **Threat-model walkthrough.** [THREAT_MODEL.md](THREAT_MODEL.md) is reviewed end-to-end before each tag. Every adversary in the catalog must have a covering test.
6. **Public bug bounty.** $10K → $50K → $250K tiers, scaled to AUM. Live before mainnet.
7. **Internal red-team week.** 5 days every quarter where we attack our own deployment on a fork.
8. **Public second-eye review.** Each PR ≥ 200 LoC posted as a public review request; community PR review tag.

**The safety net.** Self-audit's blast-radius mitigation is **AUM caps**:

| Mainnet phase | AUM cap per mandate | Total protocol AUM cap | Trigger to advance                     |
| ------------- | ------------------- | ---------------------- | -------------------------------------- |
| Pilot (M0)    | $10,000             | $50,000                | 30 days zero incidents + bounty live   |
| Soft launch (M1) | $100,000         | $500,000               | 60 days zero incidents + 2 mandate types proven |
| Open beta (M2) | $1,000,000         | $5,000,000             | 90 days zero incidents + 5 external agents stable |
| GA (M3)       | uncapped            | uncapped                | 180 days zero incidents + reputation graph mature |

**Cost of being wrong.** Self-audit catches less than expert audit. Mitigation: caps + bounty + insurance pool absorb the residual. If a critical bug is discovered, `MandateAdmin` pauses; insurance pool covers up to cap; we publish a post-mortem. Reputation cost > dollar cost; the protocol survives one incident with caps in place.

**Cost of being right.** External auditor signaling is a marketing tool we're forgoing. Mitigation: public reproducibility — every contract has its threat-model row; every test has its adversary; the bounty bar speaks louder than any third-party stamp.

---

## ADR-0011: No token at v0

**Status:** Accepted (2026-05-06).

**Decision.** No protocol token at v0. Reputation is the only earned asset. A token may be introduced post-PMF for governance and contributor alignment; never for fundraising under the current scope.

**Cost of being wrong.** Some hackathon judges over-index on tokenomics. Mitigation: roadmap names a token *path*, not a token launch.

---

## ADR-0012: Oracles — Pyth primary, RedStone fallback, Chainlink cross-check

**Status:** Accepted (2026-05-06).

**Decision.** `MandateSpec.oracle_set` MUST list at least 2 oracles. Default set: Pyth (primary, sub-second), RedStone (fallback). Institutional mandates also require Chainlink as cross-check; `risk_check` bitfield rejects decisions where any pair disagrees beyond `max_oracle_skew_bps`.

**Cost of being wrong.** Multi-oracle adds latency. Mitigation: skew check is local and cheap; primary path is unaffected.

---

## ADR-0013: Indexer stack — TypeScript + Postgres + Drizzle

**Status:** Accepted (2026-05-06).

**Decision.** Indexer is a long-running Node service. Postgres for state. Drizzle for type-safe queries. viem for Mantle RPC. No GraphQL framework; thin REST + tRPC where useful. Optional Subsquid integration later if event firehose volume demands.

---

## ADR-0014: Account abstraction — ERC-4337 with Mantle paymaster

**Status:** Accepted (2026-05-06).

**Decision.** Retail surfaces (web + Telegram) use ERC-4337 smart accounts. Argus runs a paymaster that sponsors first deposit + first redemption per address. Institutional API uses EOAs / Safes directly.

**Cost of being wrong.** Paymaster spam. Mitigation: rate limit per address + per IP; per-address sponsor cap of $5 in gas lifetime.

---

## ADR-0015: Privacy — hashes on-chain, full prompts in encrypted blob with key escrow

**Status:** Accepted (2026-05-06).

**Decision.** `prompt_hash` and `inputs_root` are public Merkle roots. The full prompts and inputs are stored encrypted (per-attestation key) on Filecoin. Decryption keys held in a 3-of-5 key-escrow Safe (Argus team + 2 community signers). Auditors can request decryption with on-chain reason; Safe approves on-chain; key released to requester.

**Why not fully public.** Strategy IP. If a winning agent's prompt is fully public, every other agent copies it within hours.

**Why not fully private.** "Trust me bro." Hashes prove the prompt didn't change between attestation and audit.

**Cost of being wrong.** Key escrow is a centralization vector. Mitigation: escrow members public; rotate every 6 months; eventually replace with threshold encryption tied to ERC-8004 reputation.
