import { describe, expect, it } from "vitest";
import type { Address, Hex } from "viem";
import { keccak256, toHex } from "viem";
import {
  type AttestationEnvelope,
  decodeEnvelope,
  encodeEnvelope,
} from "../src/attestation/codec.js";
import { deriveDecisionId } from "../src/attestation/digest.js";

const ZERO32: Hex = `0x${"00".repeat(32)}` as Hex;
const ZERO20: Address = `0x${"00".repeat(20)}` as Address;

function makeEnvelope(): AttestationEnvelope {
  const venue: Address = "0x1111111111111111111111111111111111111111";
  const assetIn: Address = "0x2222222222222222222222222222222222222222";
  const assetOut: Address = "0x3333333333333333333333333333333333333333";

  const modelHash = keccak256(toHex("model:claude-sonnet-4-6@1234"));
  const promptHash = keccak256(toHex("prompt:hyacinth-v1"));
  const inputsRoot = keccak256(toHex("inputs:fixture"));
  const outputsRoot = keccak256(toHex("outputs:fixture"));
  const calldataHash = keccak256(toHex("calldata:fixture"));
  const mandateId = keccak256(toHex("mandate:stable-yield-usdy"));

  const pinned = {
    agentId: 42n,
    mandateId,
    decisionId: ZERO32, // overwritten below
    blockCommit: 1_000_000n,
    expiresAt: 1_000_010n,
    modelHash,
    promptHash,
    inputsRoot,
    outputsRoot,
    calldataHash,
    venue,
    riskCheck: 0xff,
    nonce: 7n,
  };
  pinned.decisionId = deriveDecisionId(pinned);

  return {
    body: {
      version: 1,
      agentId: pinned.agentId,
      mandateId,
      decisionId: pinned.decisionId,
      blockCommit: pinned.blockCommit,
      expiresAt: pinned.expiresAt,
      modelHash,
      promptHash,
      inputsRoot,
      outputsRoot,
      calldataHash,
      venue,
      assetIn,
      assetOut,
      amountIn: 10n ** 6n,
      minAmountOut: 9n * 10n ** 5n,
      riskCheck: pinned.riskCheck,
      nonce: pinned.nonce,
    },
    signature: `0x${"ab".repeat(65)}` as Hex,
    teeQuote: `0x${"cd".repeat(64)}` as Hex,
    pinned,
  };
}

describe("attestation envelope codec", () => {
  it("encodes a well-formed envelope without throwing", () => {
    const env = makeEnvelope();
    const bytes = encodeEnvelope(env);
    expect(bytes.length).toBeGreaterThan(200);
    // first two bytes are the BODY tag 0x01 0x00
    expect(bytes[0]).toBe(0x01);
    expect(bytes[1]).toBe(0x00);
  });

  it("decodes the body section back to the same fields (round-trip)", () => {
    const env = makeEnvelope();
    const wire = encodeEnvelope(env);
    const decoded = decodeEnvelope(wire);

    expect(decoded.body.agentId).toBe(env.body.agentId);
    expect(decoded.body.mandateId).toBe(env.body.mandateId);
    expect(decoded.body.decisionId).toBe(env.body.decisionId);
    expect(decoded.body.modelHash).toBe(env.body.modelHash);
    expect(decoded.body.promptHash).toBe(env.body.promptHash);
    expect(decoded.body.calldataHash).toBe(env.body.calldataHash);
    expect(decoded.body.venue.toLowerCase()).toBe(env.body.venue.toLowerCase());
    expect(decoded.body.assetIn.toLowerCase()).toBe(env.body.assetIn.toLowerCase());
    expect(decoded.body.assetOut.toLowerCase()).toBe(env.body.assetOut.toLowerCase());
    expect(decoded.body.amountIn).toBe(env.body.amountIn);
    expect(decoded.body.minAmountOut).toBe(env.body.minAmountOut);
    expect(decoded.body.riskCheck).toBe(env.body.riskCheck);
    expect(decoded.body.nonce).toBe(env.body.nonce);
  });

  it("rejects truncated envelopes", () => {
    const env = makeEnvelope();
    const wire = encodeEnvelope(env);
    expect(() => decodeEnvelope(wire.subarray(0, 10))).toThrow();
  });

  it("rejects bad section tag", () => {
    const env = makeEnvelope();
    const wire = encodeEnvelope(env).slice();
    wire[0] = 0xff;
    expect(() => decodeEnvelope(wire)).toThrow(/bad tag/);
  });

  it("derives a stable decision_id from pinned fields", () => {
    const env = makeEnvelope();
    const recomputed = deriveDecisionId(env.pinned);
    expect(recomputed).toBe(env.pinned.decisionId);
  });
});
