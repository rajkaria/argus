/**
 * @argus/runtime — agent runtime entrypoint.
 *
 * Responsibilities:
 *  - Boot inside a Phala Dstack TEE
 *  - Pull current vault state, allowed venues, oracles
 *  - Run the agent's strategy hook
 *  - Build, sign, and publish an ArgusAttestation
 *  - Forward calldata via VaultExecutor
 *
 * In dev mode (FLAG_MOCK_TEE=1), the enclave key is a static dev key and tee_quote is empty.
 * In prod, the enclave bootstraps from Dstack and obtains a fresh DCAP quote.
 */
export { runOnce } from "./runner.js";
export type { Strategy, StrategyContext, StrategyDecision } from "./strategy.js";
