import { type Hex, concat, encodeAbiParameters, hexToBytes, keccak256, toHex } from "viem";
import type { PinnedFields } from "./envelope.js";

/**
 * Compute the keccak256 digest the enclave signs over.
 * Domain-separated to prevent cross-protocol replay: 0x19 || "ArgusAttestation\x01" || body.
 */
export function bodyDigest(bodyCbor: Uint8Array): Hex {
  const prefix = new Uint8Array([0x19, ...new TextEncoder().encode("ArgusAttestation"), 0x01]);
  const buf = new Uint8Array(prefix.length + bodyCbor.length);
  buf.set(prefix, 0);
  buf.set(bodyCbor, prefix.length);
  return keccak256(toHex(buf));
}

/**
 * Derive the canonical decision ID from the pinned fields. MUST match the value the enclave
 * pinned in the envelope; verifier rejects on mismatch.
 */
export function deriveDecisionId(p: Omit<PinnedFields, "decisionId">): Hex {
  const envRoot = keccak256(
    encodeAbiParameters(
      [
        { type: "uint256" }, // version
        { type: "uint256" }, // agentId
        { type: "bytes32" }, // mandateId
        { type: "bytes32" }, // modelHash
        { type: "bytes32" }, // promptHash
        { type: "bytes32" }, // inputsRoot
        { type: "bytes32" }, // outputsRoot
        { type: "bytes32" }, // calldataHash
      ],
      [
        1n,
        p.agentId,
        p.mandateId,
        p.modelHash,
        p.promptHash,
        p.inputsRoot,
        p.outputsRoot,
        p.calldataHash,
      ],
    ),
  );
  return keccak256(concat([envRoot, toHex(p.nonce, { size: 8 })]));
}

/**
 * Compute a Merkle root over a list of leaves with the same construction the enclave uses:
 * binary tree, sha256 (NOT keccak), sorted-pair hashing, single-leaf passes through.
 */
export function merkleRootSha256(leaves: Hex[]): Hex {
  if (leaves.length === 0) return "0x" + "00".repeat(32);
  if (leaves.length === 1) return leaves[0]!;
  let layer = leaves.map((l) => hexToBytes(l));
  while (layer.length > 1) {
    const next: Uint8Array[] = [];
    for (let i = 0; i < layer.length; i += 2) {
      const a = layer[i]!;
      const b = i + 1 < layer.length ? layer[i + 1]! : a;
      const [lo, hi] = compareBytes(a, b) < 0 ? [a, b] : [b, a];
      next.push(sha256Sync(concatBytes(lo, hi)));
    }
    layer = next;
  }
  return toHex(layer[0]!);
}

function compareBytes(a: Uint8Array, b: Uint8Array): number {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i]! !== b[i]!) return a[i]! - b[i]!;
  }
  return a.length - b.length;
}

function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

/** Synchronous SHA-256 using node:crypto when available, falls back to WebCrypto in tests. */
function sha256Sync(data: Uint8Array): Uint8Array {
  // Lazy require to keep ESM happy under Node
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const nodeCrypto = require("node:crypto") as typeof import("node:crypto");
  return new Uint8Array(nodeCrypto.createHash("sha256").update(data).digest());
}
