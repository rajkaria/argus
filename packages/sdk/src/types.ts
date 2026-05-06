import type { Address, Hex } from "viem";

/** Argus protocol semantic version. Bumped when the attestation envelope changes. */
export const PROTOCOL_VERSION = 1 as const;

/** ERC-8004 agent ID. */
export type AgentId = bigint;

/** keccak256 of the canonical mandate spec JSON. */
export type MandateId = Hex;

/** keccak256(env_root || nonce). Replay-protected. */
export type DecisionId = Hex;

export type RiskBitName =
  | "VENUE_ALLOWED"
  | "ASSET_ALLOWED"
  | "POSITION_WITHIN_MAX"
  | "ORACLE_FRESH"
  | "ORACLE_AGREE"
  | "DRAWDOWN_OK"
  | "LIQUIDITY_OK"
  | "MIN_OUT_REASONABLE"
  | "BLOCK_FRESH"
  | "NONCE_MONOTONIC"
  | "BLOCKLIST_CLEAN"
  | "KYC_OK";

export const RiskBit: Record<RiskBitName, number> = {
  VENUE_ALLOWED: 1 << 0,
  ASSET_ALLOWED: 1 << 1,
  POSITION_WITHIN_MAX: 1 << 2,
  ORACLE_FRESH: 1 << 3,
  ORACLE_AGREE: 1 << 4,
  DRAWDOWN_OK: 1 << 5,
  LIQUIDITY_OK: 1 << 6,
  MIN_OUT_REASONABLE: 1 << 7,
  BLOCK_FRESH: 1 << 8,
  NONCE_MONOTONIC: 1 << 9,
  BLOCKLIST_CLEAN: 1 << 10,
  KYC_OK: 1 << 11,
};

export type SlashReason =
  | "INVALID_ATTESTATION"
  | "MANDATE_BREACH"
  | "DRAWDOWN_BREACH"
  | "EMERGENCY_UNWIND"
  | "GOVERNANCE_DISPUTE";

/** Default Mantle deployment metadata; resolved per-network at runtime. */
export interface NetworkConfig {
  chainId: number;
  rpcUrl: string;
  contracts: {
    mandateVaultFactory: Address;
    agentRegistry: Address;
    attestationVerifier: Address;
    reputationOracle: Address;
    capitalAllocator: Address;
    slashController: Address;
    insurancePool: Address;
    feeRouter: Address;
  };
}
