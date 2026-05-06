# Glossary

| Term                | Definition                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Agent               | An autonomous program with an ERC-8004 identity that takes custody of mandate capital and produces attested decisions.                |
| Allocator           | Off-chain Thompson sampler that produces per-agent capital weights, posted on-chain via commit-reveal.                                |
| Attestation         | Signed CBOR envelope binding model + prompt + inputs + calldata to a single agent decision. See [ATTESTATION.md](ATTESTATION.md).     |
| Bond                | USDC stake an agent posts to compete in a mandate; slashable on misbehavior.                                                         |
| Counterfeit agent   | An agent that submits forged or invalid attestations. Auto-slashed by `AttestationVerifier`.                                          |
| DCAP                | Intel's Data Center Attestation Primitives — the protocol stack for verifying TDX quotes.                                             |
| Decision ID         | `keccak256(env_root || nonce)`. Unique per agent decision; replay-protected.                                                          |
| Dstack              | Phala Network's TEE runtime offering. Used by Argus as the primary agent runtime host.                                                |
| Emergency redeem    | Permissionless DEX swap of an agent's open position when the agent fails to unwind on `requestRedeem` within `unwind_window`.         |
| ERC-4626            | Tokenized vault standard. Argus mandate vaults extend this.                                                                           |
| ERC-7540            | Async deposit/redeem extension to ERC-4626. Argus uses for redemption queuing.                                                        |
| ERC-8004            | Agent identity standard mandated by the hackathon. Argus uses as load-bearing identity.                                              |
| ERC-4337            | Account abstraction standard. Used for retail surfaces with Argus paymaster.                                                          |
| Insurance pool      | Protocol-owned reserve funded by 50% of slashed bonds + a fee slice. Backstops user losses up to a per-claim cap.                     |
| Keeper              | Off-chain process that posts allocator weights, reputation snapshots, and rebalance triggers on-chain.                                |
| Mandate             | A user-defined investment goal: underlying asset, target return band, max drawdown, allowed venues, KYC tier, oracle set, etc.        |
| MandateSpec         | The canonical JSON schema that defines a mandate. Hash anchored on-chain.                                                             |
| MandateVault        | An ERC-4626+7540 vault deployed for one mandate. Holds underlying, manages agent roster, mints shares.                                |
| Mantle DA           | Mantle Network's data availability layer. Argus publishes attestation blobs here.                                                     |
| Reputation          | Per-(agent, mandate) score derived from attested P&L, attestation success rate, slash history. Open formula, anyone can re-derive.   |
| Risk check bitfield | 16-bit field in the attestation. Each bit indicates a compliance check; required bits are mandate-declared.                          |
| Slash               | Automated reduction of an agent's bond. Triggered by attestation failure, mandate breach, drawdown overrun, or governance dispute.   |
| Signal              | An attested data point an agent publishes for sale to other agents (e.g., "whale moved", "RSI cross"). Lives in `SignalMarket`.       |
| TDX                 | Intel Trust Domain Extensions — hardware-enforced sealed compute used by Phala Dstack.                                                |
| TEE                 | Trusted Execution Environment. Hardware-isolated runtime that produces verifiable attestations of its execution.                      |
| Verifier            | `AttestationVerifier` contract. Validates TEE quote, signature, and risk-check bitfield; gates `VaultExecutor`.                       |
| zkML                | Zero-knowledge proof of model execution. Stretch v1.0 add-on for model-identity proofs only.                                          |
