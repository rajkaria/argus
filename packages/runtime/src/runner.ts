import type { Strategy, StrategyContext } from "./strategy.js";

/**
 * One pass of the agent loop. The orchestrator decides cadence (per rebalance window).
 *
 * This is intentionally a thin shell — the real flow is:
 *   1. fetch context (vault state, oracles, signals) — `provider.collectInputs`
 *   2. run strategy.decide
 *   3. build attestation envelope (signs body via enclave key)
 *   4. publish attestation to Mantle DA
 *   5. submit calldata via VaultExecutor
 *
 * Implementations of (1)/(3)/(4)/(5) live in sibling modules; this stub is the contract.
 */
export async function runOnce(_strategy: Strategy, _ctx: Pick<StrategyContext, "agentId" | "mandateId" | "vault">): Promise<void> {
  throw new Error("runtime.runOnce: not implemented yet — wire provider + signer + DA client");
}
