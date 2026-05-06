import { type Hex, keccak256, toHex } from "viem";
import { z } from "zod";

const Address = z.string().regex(/^0x[0-9a-fA-F]{40}$/u);

/**
 * Canonical mandate spec — must round-trip through JSON.stringify (no Maps, no Dates).
 * `mandateId = keccak256(canonical JSON bytes)` is the on-chain anchor.
 */
export const MandateSpecSchema = z.object({
  schemaVersion: z.literal(1),
  name: z.string().min(3).max(64),
  description: z.string().max(2048),
  underlying: Address,
  bondAsset: Address,
  bondMin: z.string().regex(/^\d+$/u), // decimal string in token-min units
  bondCurveK: z.string().regex(/^\d+$/u),
  targetApyBandBps: z.tuple([z.number().int(), z.number().int()]),
  maxDrawdownBps: z.number().int().positive().max(10_000),
  maxPositionPctBps: z.number().int().positive().max(10_000),
  maxOracleSkewBps: z.number().int().min(0).max(10_000),
  maxSlippageBps: z.number().int().min(0).max(10_000),
  rebalanceWindowSec: z.number().int().positive(),
  unwindWindowSec: z.number().int().min(60),
  maxOracleAgeSec: z.number().int().positive(),
  maxBlockDrift: z.number().int().nonnegative(),
  requiredRiskBits: z.number().int().min(1).max(0xffff),
  totalAumCap: z.string().regex(/^\d+$/u),
  perDepositorCap: z.string().regex(/^\d+$/u),
  kycRequired: z.boolean(),
  governance: Address,
  allowedVenues: z.array(Address).min(1),
  allowedAssets: z.array(Address).min(1),
  blockedAddresses: z.array(Address),
  oracleSet: z.array(Address).min(2),
});

export type MandateSpec = z.infer<typeof MandateSpecSchema>;

/**
 * Produce the canonical JSON encoding used for hashing. Stable key order, no whitespace.
 * Anyone implementing a verifier in another language MUST follow this exactly.
 */
export function canonicalize(spec: MandateSpec): string {
  MandateSpecSchema.parse(spec);
  return JSON.stringify(sortKeys(spec as unknown));
}

export function mandateId(spec: MandateSpec): Hex {
  const json = canonicalize(spec);
  return keccak256(toHex(new TextEncoder().encode(json)));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[k] = sortKeys((value as Record<string, unknown>)[k]);
    }
    return sorted;
  }
  return value;
}
