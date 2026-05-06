import type { Address, Hex } from "viem";

/**
 * Inputs the strategy sees. Indexer prepares this; runtime hashes it into `inputs_root`.
 * Each entry contributes a leaf: sha256(`source_id` || JSON(`data`)).
 */
export interface StrategyInput {
  sourceId: string; // e.g. "pyth:USDY/USD" or "mantle:vault:0x..."
  data: unknown;
}

export interface StrategyContext {
  agentId: bigint;
  mandateId: Hex;
  vault: Address;
  underlying: Address;
  vaultBalance: bigint;
  inputs: StrategyInput[];
  /** Block number at which inputs were read; pinned in the attestation as `block_commit`. */
  blockCommit: bigint;
}

/** What the strategy returns — a fully-formed proposed action. */
export interface StrategyDecision {
  venue: Address;
  assetIn: Address;
  assetOut: Address;
  amountIn: bigint;
  minAmountOut: bigint;
  /** ABI-encoded calldata for `venue`. The runtime hashes this into `calldata_hash`. */
  calldata: Hex;
  /** Optional human-readable reasoning for the public attestation card. */
  reasoning?: string;
}

export interface Strategy {
  readonly name: string;
  /** Stable hash committed into AgentRegistry.commitments on agent registration. */
  readonly promptHash: Hex;
  readonly modelHash: Hex;
  decide(ctx: StrategyContext): Promise<StrategyDecision | null>;
}
