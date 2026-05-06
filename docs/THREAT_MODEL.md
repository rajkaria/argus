# Argus Threat Model

A self-audited protocol must take its threat model more seriously than one with a third-party stamp. This document catalogues every adversary we explicitly defend against, the attack surface they target, our mitigation, and the test that proves the mitigation works. **Every row must point to a passing test.**

## 1. Adversary catalogue

| ID  | Adversary                          | Goal                                                       | Capability                                                  |
| --- | ---------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------- |
| A1  | Counterfeit-attestation agent      | Submit calldata without producing a valid TEE quote        | Has bond, controls registered enclave key, can post DA blob |
| A2  | Mandate-breach agent               | Trade outside mandate (banned venue, asset, position size) | Has bond, valid attestation, valid TEE quote                |
| A3  | Drawdown-overrun agent             | Push position past `max_drawdown_bps`                      | Has bond, valid attestation                                 |
| A4  | Oracle-manipulator                 | Exploit oracle staleness or price skew                     | Can move external oracle                                     |
| A5  | Front-runner                       | See attestation in mempool, race the calldata              | Public mempool, fast bot                                    |
| A6  | Sybil agent registrar              | Mint many cheap agents to game allocator exploration       | Capital for many bond floors                                 |
| A7  | Withdrawal griefer (agent side)    | Refuse to unwind on `requestRedeem`                        | Holds open position                                          |
| A8  | Withdrawal griefer (user side)     | Spam redemption requests to DoS the queue                  | Many small accounts                                          |
| A9  | Enclave-key compromise             | Steal enclave signing key                                  | TEE side-channel, supply-chain                              |
| A10 | Reentrancy / flash-loan attacker   | Exploit vault accounting in same-tx callbacks              | Standard DeFi attacker                                      |
| A11 | Verifier-bypass attacker           | Trick `AttestationVerifier` into accepting forged quote    | Crafted attestation bytes                                   |
| A12 | Allocator-griefer                  | Submit weight commit, never reveal                         | Indexer access (insider)                                    |
| A13 | Insurance-pool drainer             | Trigger false slashes to extract insurance payouts         | Multiple agents, governance access                          |
| A14 | Governance-attack (Safe key theft) | Push malicious upgrade through timelock                    | 2 of 3 Safe keys                                             |
| A15 | DA-withholding                     | Post attestation digest on-chain but withhold full blob    | Compromised Mantle DA path                                   |
| A16 | Pause griefer                      | Spam-pause to DoS the protocol                             | Has pauser role / Safe key                                   |
| A17 | Slippage attacker                  | Force unfavorable swap during emergency redeem             | Sandwich bot                                                |
| A18 | Replay attacker                    | Resubmit a valid attestation against a different state     | Public attestation history                                  |
| A19 | Donation attack (ERC-4626 inflation) | Inflate first share to steal subsequent deposits         | First depositor edge                                         |
| A20 | Cross-mandate contamination        | Use one mandate's funds to pad another's metrics           | Multi-mandate agent                                          |

## 2. Mitigations

### A1 — Counterfeit attestation

**Surface.** `VaultExecutor.executeAttested` → `AttestationVerifier.verify`.

**Mitigation.** Verifier checks (in order, fail-fast):
1. CBOR decodes cleanly into `ArgusAttestation`.
2. `tee_quote` validates against Phala/Automata DCAP root certs.
3. `signature` recovers to the registered enclave key for `agent_id`.
4. `calldata_hash == keccak256(calldata_arg)`.
5. `mandate_id == vault.mandateId()`.
6. `model_hash` and `prompt_hash` match `agent.commitments()` (model + prompt cannot drift mid-mandate without re-attestation).
7. `risk_check` bitfield's mandatory bits set.
8. Replay nonce: `decision_id` not previously seen.

On any failure, `SlashController.slashBond(agentId, INVALID_ATTESTATION)` fires. 100% of bond.

**Tests.** `AttestationVerifier.t.sol` has one negative test per fail step. `Slash.t.sol` proves slash fires.

### A2 — Mandate breach

**Surface.** `VaultExecutor.executeAttested` → `MandateVault.checkMandateCompliance`.

**Mitigation.** Vault hook reads the decoded calldata venue + selector + decoded params, checks against `MandateSpec.allowed_venues`, `allowed_assets`, `max_position_pct`. Breach: revert + `SlashController.slashBond(agentId, MANDATE_BREACH)`. 50% of bond.

**Tests.** `MandateBreach.t.sol`: each restriction has a positive (compliant) and negative (slashed) case.

### A3 — Drawdown overrun

**Surface.** `ReputationOracle.recordSnapshot` (called by indexer keeper).

**Mitigation.** Oracle checks rolling drawdown against `MandateSpec.max_drawdown_bps`. On breach, fires `SlashController.slashBond(agentId, DRAWDOWN_BREACH)`. 25% of bond. Allocator weights for that agent collapse to zero.

**Tests.** `Drawdown.t.sol`: simulated price path drives synthetic drawdown.

### A4 — Oracle manipulation

**Mitigation.** `MandateSpec.oracle_set` ≥ 2 oracles. `risk_check` rejects if pairwise skew > `max_oracle_skew_bps`. Stale price (last update > `max_oracle_age`) rejected.

**Tests.** `Oracle.t.sol`: forks with mocked Pyth deviation > skew threshold; verify rejection.

### A5 — Front-running of agent decisions

**Mitigation.** Two layers:
1. Attestation includes `block_number_commit` and `expires_at_block`. Executor rejects if `block.number > expires_at_block`.
2. Calldata always uses `minOut` / `maxIn` slippage bounds derived from oracle price ± `MandateSpec.max_slippage_bps`.

**Tests.** `FrontRun.t.sol`: forge time-warp with a sandwich bot in a fork.

### A6 — Sybil agent registration

**Mitigation.** `AgentRegistry.mint` requires `bond ≥ MandateSpec.bond_min` paid up front. Reputation starts at zero; allocator exploration weight is bounded (no agent gets > 10% of vault until 30-day track record).

**Tests.** `Sybil.t.sol`: prove allocator weight cap holds.

### A7 — Agent refuses to unwind on redeem

**Mitigation.** `MandateVault.requestRedeem` schedules unwind by `mandate.unwind_window` (default 24h). On expiry, `emergencyRedeem` permissionlessly liquidates the agent's position via Pendle/DEX at oracle ± slippage. Agent slashed `EMERGENCY_UNWIND` (25% of bond, scaled by share of vault).

**Tests.** `EmergencyRedeem.t.sol`.

### A8 — Withdrawal queue spam

**Mitigation.** Per-address rate limit (1 active redeem request per address). Dust threshold: `requestRedeem` rejects if shares < 0.001% of vault total. ERC-4337 paymaster does not sponsor redeems.

**Tests.** `WithdrawSpam.t.sol`.

### A9 — Enclave-key compromise

**Mitigation.** Keys cannot be re-registered freely. `AgentRegistry.rotateEnclaveKey` requires a fresh quote AND a 7-day cooldown during which the agent earns no reputation and produces no attestations. Out-of-band keys get rejected at the verifier (signature mismatch → A1 path).

**Tests.** `KeyRotate.t.sol`.

### A10 — Reentrancy / flash-loan

**Mitigation.** OpenZeppelin `ReentrancyGuard` on every state-mutating external function. ERC-4626 share math uses `convertToShares` / `convertToAssets` against `totalAssets()` snapshot at function start. Vault holds underlying directly; only `VaultExecutor` can move it; executor is single-purpose.

**Tests.** `Reentrancy.t.sol` + `Echidna_Vault.yaml` invariants on `totalAssets ≥ totalShares * sharePrice` floor.

### A11 — Verifier-bypass

**Mitigation.** Verifier path is small and pure. Quote validation goes through Automata's audited DCAP contracts (third-party hardened). Our wrapper does no exotic decoding; it pins signature scheme + replay nonce + commitment matching.

**Tests.** halmos symbolic execution on `verify()`. Differential test against Automata reference.

### A12 — Allocator commit, never reveal

**Mitigation.** If reveal does not arrive within `commit_timeout` (default 1h), commitment expires and the previous weight set remains active. Indexer is monitored and alerted; multi-keeper redundancy.

**Tests.** `AllocatorTimeout.t.sol`.

### A13 — Insurance-pool drainer

**Mitigation.** Insurance payouts require: (a) on-chain proof of harm (depositor's loss > slash recovery), (b) 7-day claim window, (c) `MandateAdmin` 2-of-3 sign-off, (d) per-claim cap = 10% of insurance pool.

**Tests.** `InsurancePool.t.sol`.

### A14 — Governance attack (Safe key theft)

**Mitigation.** 48h timelock on every protocol-contract upgrade. Public upgrade events broadcast on Discord, X, email list. Any depositor can `requestRedeem` during the timelock window. Argus team published security incident playbook commits to pause + announce within 1h of detected compromise.

**Tests.** `Timelock.t.sol`.

### A15 — DA withholding

**Mitigation.** Attestation digest stored on L2 (Mantle execution layer); full blob on Mantle DA. Indexer maintains a public mirror (S3 + IPFS). If DA withholds, indexer mirror serves; if both fail, agent's recent attestations are quarantined (allocator weight goes to 0) until proof of availability.

**Tests.** `DAWithhold.t.sol` (simulated unavailability).

### A16 — Pause griefer

**Mitigation.** Pause requires 2-of-3 Safe. Pause auto-expires in 7 days (must be re-asserted). During pause, deposits blocked; redemptions still flow to the emergency-redeem path.

**Tests.** `Pause.t.sol`.

### A17 — Emergency-redeem slippage

**Mitigation.** `emergencyRedeem` uses oracle price + `max_slippage_bps`. If realized slippage exceeds bound, transaction reverts; user can retry with widened bound or wait for normal unwind. Slippage attempt is logged.

**Tests.** `EmergencyRedeemSlippage.t.sol`.

### A18 — Replay attestation

**Mitigation.** Verifier maintains `seenDecisionIds` mapping; rejects duplicates. `decision_id = keccak256(env_root || nonce)` where nonce is an enclave-monotonic counter.

**Tests.** `Replay.t.sol`.

### A19 — ERC-4626 inflation attack

**Mitigation.** Virtual shares offset (OpenZeppelin pattern): `_decimalsOffset() = 6` so inflation cost > $1M for any meaningful steal. First-deposit dead-shares of 1e6 minted at vault deploy.

**Tests.** `InflationAttack.t.sol`.

### A20 — Cross-mandate contamination

**Mitigation.** Each mandate's bond is segregated. Reputation is per-(agent, mandate) pair. Performance fee accrual per mandate. No cross-mandate flash transfers; a single agent operating two mandates uses two separate bonds.

**Tests.** `CrossMandate.t.sol`.

## 3. Out-of-scope (acknowledged, accepted)

| Risk                                | Why we don't mitigate                                                |
| ----------------------------------- | -------------------------------------------------------------------- |
| TEE side-channel (Spectre-class)    | Defense-in-depth: bonds + insurance + governance dispute             |
| 51% attack on Mantle                 | Mantle's problem; we benefit from Mantle's security upgrades         |
| Solidity 0.8.27 compiler bug         | Pinned + tested across Foundry harness; would affect every protocol |
| End-to-end social engineering of a depositor | Educate via UI; not mitigated by protocol                    |

## 4. Audit checklist (run before every tag)

- [ ] `forge test` green, coverage ≥ 95% lines / 90% branches
- [ ] `slither` HIGH = 0
- [ ] `echidna` invariants green for 100M+ calls
- [ ] `halmos` clean on `AttestationVerifier`, `SlashController`, `MandateVault.executeAttested`
- [ ] Every `T-` test in this doc passes
- [ ] Threat-model walkthrough completed by ≥ 1 reviewer
- [ ] Public second-eye PR review on every change ≥ 200 LoC
- [ ] AUM caps confirmed in `MandateSpec` constants
- [ ] Pause + timelock dry-run on testnet within last 7 days
- [ ] Insurance pool balance ≥ floor
- [ ] Bounty page live and triaging within 48h SLA
