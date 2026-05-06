/**
 * @argus/indexer — off-chain keeper + reputation oracle + audit exporter.
 *
 * Subsystems:
 *  - eventListener: subscribes to Mantle logs (Vault, Verifier, Slash, Allocator)
 *  - daReader: pulls full attestation blobs from Mantle DA
 *  - reputation: computes rolling Sharpe/Sortino/score per (agent, mandate)
 *  - allocator: Thompson sampler that commits/reveals per-vault weights
 *  - auditExporter: produces signed JSONL nightly drops
 *  - api: read-only REST/GraphQL surface for web + TG mini-app + institutional consumers
 *
 * Each subsystem runs in its own loop; orchestration happens in `runtime/main.ts`.
 */
export * from "./schema.js";
