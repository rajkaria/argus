import type { Address } from "viem";
import type { MandateSpec } from "./spec.js";
import { RiskBit } from "../types.js";

/**
 * Reference mandate templates. Addresses are placeholders — fill from the network deployment.
 * Use these as starting points for the 5 reference mandates Argus ships with.
 */

const ZERO: Address = "0x0000000000000000000000000000000000000000";

const STD_RISK_BITS =
  RiskBit.VENUE_ALLOWED |
  RiskBit.ASSET_ALLOWED |
  RiskBit.POSITION_WITHIN_MAX |
  RiskBit.ORACLE_FRESH |
  RiskBit.ORACLE_AGREE |
  RiskBit.MIN_OUT_REASONABLE |
  RiskBit.BLOCK_FRESH |
  RiskBit.NONCE_MONOTONIC |
  RiskBit.BLOCKLIST_CLEAN;

export interface TemplateOverrides {
  underlying: Address;
  bondAsset: Address;
  governance: Address;
  allowedVenues: Address[];
  allowedAssets: Address[];
  oracleSet: Address[];
  blockedAddresses?: Address[];
}

export function stableYieldUSDY(o: TemplateOverrides): MandateSpec {
  return {
    schemaVersion: 1,
    name: "stable-yield-usdy",
    description: "Conservative USDY yield via Pendle PT rollovers and money-market lending.",
    underlying: o.underlying,
    bondAsset: o.bondAsset,
    bondMin: "1000000000", // 1,000 USDC (6 decimals)
    bondCurveK: "1000000",
    targetApyBandBps: [400, 700],
    maxDrawdownBps: 200,
    maxPositionPctBps: 4_000,
    maxOracleSkewBps: 50,
    maxSlippageBps: 30,
    rebalanceWindowSec: 60 * 60 * 6,
    unwindWindowSec: 60 * 60 * 24,
    maxOracleAgeSec: 60 * 5,
    maxBlockDrift: 8,
    requiredRiskBits: STD_RISK_BITS,
    totalAumCap: "10000000000", // $10K cap during M0
    perDepositorCap: "5000000000",
    kycRequired: false,
    governance: o.governance,
    allowedVenues: o.allowedVenues,
    allowedAssets: o.allowedAssets,
    blockedAddresses: o.blockedAddresses ?? [],
    oracleSet: o.oracleSet,
  };
}

export function deltaNeutralMETH(o: TemplateOverrides): MandateSpec {
  return {
    schemaVersion: 1,
    name: "delta-neutral-meth",
    description: "Delta-neutral mETH: long spot mETH, short equivalent perp.",
    underlying: o.underlying,
    bondAsset: o.bondAsset,
    bondMin: "2500000000", // 2,500 USDC
    bondCurveK: "2000000",
    targetApyBandBps: [600, 900],
    maxDrawdownBps: 400,
    maxPositionPctBps: 6_000,
    maxOracleSkewBps: 75,
    maxSlippageBps: 60,
    rebalanceWindowSec: 60 * 60 * 4,
    unwindWindowSec: 60 * 60 * 24,
    maxOracleAgeSec: 60 * 5,
    maxBlockDrift: 8,
    requiredRiskBits: STD_RISK_BITS,
    totalAumCap: "10000000000",
    perDepositorCap: "5000000000",
    kycRequired: false,
    governance: o.governance,
    allowedVenues: o.allowedVenues,
    allowedAssets: o.allowedAssets,
    blockedAddresses: o.blockedAddresses ?? [],
    oracleSet: o.oracleSet,
  };
}

export function usdeYield(o: TemplateOverrides): MandateSpec {
  return {
    schemaVersion: 1,
    name: "usde-yield",
    description: "Ethena USDe native yield + Pendle PT rotation.",
    underlying: o.underlying,
    bondAsset: o.bondAsset,
    bondMin: "1500000000",
    bondCurveK: "1500000",
    targetApyBandBps: [800, 1500],
    maxDrawdownBps: 300,
    maxPositionPctBps: 5_000,
    maxOracleSkewBps: 75,
    maxSlippageBps: 50,
    rebalanceWindowSec: 60 * 60 * 6,
    unwindWindowSec: 60 * 60 * 24,
    maxOracleAgeSec: 60 * 5,
    maxBlockDrift: 8,
    requiredRiskBits: STD_RISK_BITS,
    totalAumCap: "10000000000",
    perDepositorCap: "5000000000",
    kycRequired: false,
    governance: o.governance,
    allowedVenues: o.allowedVenues,
    allowedAssets: o.allowedAssets,
    blockedAddresses: o.blockedAddresses ?? [],
    oracleSet: o.oracleSet,
  };
}

export function mntAlphaHunt(o: TemplateOverrides): MandateSpec {
  return {
    schemaVersion: 1,
    name: "mnt-alpha-hunt",
    description: "Aggressive MNT alpha rotation across Mantle DEXs.",
    underlying: o.underlying,
    bondAsset: o.bondAsset,
    bondMin: "5000000000", // 5K USDC, higher bond for higher risk
    bondCurveK: "3000000",
    targetApyBandBps: [1500, 5000],
    maxDrawdownBps: 1500,
    maxPositionPctBps: 8_000,
    maxOracleSkewBps: 100,
    maxSlippageBps: 100,
    rebalanceWindowSec: 60 * 60 * 1,
    unwindWindowSec: 60 * 60 * 24,
    maxOracleAgeSec: 60 * 2,
    maxBlockDrift: 4,
    requiredRiskBits: STD_RISK_BITS,
    totalAumCap: "10000000000",
    perDepositorCap: "2000000000",
    kycRequired: false,
    governance: o.governance,
    allowedVenues: o.allowedVenues,
    allowedAssets: o.allowedAssets,
    blockedAddresses: o.blockedAddresses ?? [],
    oracleSet: o.oracleSet,
  };
}

export function fbtcBasket(o: TemplateOverrides): MandateSpec {
  return {
    schemaVersion: 1,
    name: "fbtc-basket",
    description: "fBTC basket-hedged exposure with periodic rebalancing.",
    underlying: o.underlying,
    bondAsset: o.bondAsset,
    bondMin: "2500000000",
    bondCurveK: "2000000",
    targetApyBandBps: [400, 1200],
    maxDrawdownBps: 500,
    maxPositionPctBps: 6_000,
    maxOracleSkewBps: 75,
    maxSlippageBps: 60,
    rebalanceWindowSec: 60 * 60 * 12,
    unwindWindowSec: 60 * 60 * 24,
    maxOracleAgeSec: 60 * 5,
    maxBlockDrift: 8,
    requiredRiskBits: STD_RISK_BITS,
    totalAumCap: "10000000000",
    perDepositorCap: "5000000000",
    kycRequired: false,
    governance: o.governance,
    allowedVenues: o.allowedVenues,
    allowedAssets: o.allowedAssets,
    blockedAddresses: o.blockedAddresses ?? [],
    oracleSet: o.oracleSet,
  };
}

export const ZERO_ADDRESS = ZERO;
