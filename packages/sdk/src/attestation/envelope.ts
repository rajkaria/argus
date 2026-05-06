import type { Address, Hex } from "viem";
import { z } from "zod";

const Bytes32 = z
  .string()
  .regex(/^0x[0-9a-fA-F]{64}$/u, "expected 0x-prefixed 32-byte hex");
const Bytes20 = z
  .string()
  .regex(/^0x[0-9a-fA-F]{40}$/u, "expected 0x-prefixed 20-byte hex");

/**
 * The signed body of an Argus attestation, before signature + tee_quote are appended.
 * Mirrors `docs/ATTESTATION.md §2` exactly. Field names are camelCased here for TS ergonomics;
 * CBOR encoding uses the snake_case names defined in the spec — see `codec.ts`.
 */
export const AttestationBodySchema = z.object({
  version: z.literal(1),
  agentId: z.bigint().nonnegative(),
  mandateId: Bytes32,
  decisionId: Bytes32,
  blockCommit: z.bigint().nonnegative(),
  expiresAt: z.bigint().nonnegative(),
  modelHash: Bytes32,
  promptHash: Bytes32,
  inputsRoot: Bytes32,
  outputsRoot: Bytes32,
  calldataHash: Bytes32,
  venue: Bytes20,
  assetIn: Bytes20,
  assetOut: Bytes20,
  amountIn: z.bigint().nonnegative(),
  minAmountOut: z.bigint().nonnegative(),
  riskCheck: z.number().int().min(0).max(0xffff),
  nonce: z.bigint().nonnegative(),
});

export type AttestationBody = z.infer<typeof AttestationBodySchema>;

export interface AttestationEnvelope {
  body: AttestationBody;
  signature: Hex;
  teeQuote: Hex;
  /** Pinned EVM-friendly mirror of body fields; on-chain verifier consumes this section. */
  pinned: PinnedFields;
}

export interface PinnedFields {
  agentId: bigint;
  mandateId: Hex;
  decisionId: Hex;
  blockCommit: bigint;
  expiresAt: bigint;
  modelHash: Hex;
  promptHash: Hex;
  inputsRoot: Hex;
  outputsRoot: Hex;
  calldataHash: Hex;
  venue: Address;
  riskCheck: number;
  nonce: bigint;
}
