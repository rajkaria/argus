import { encode as cborEncode, decode as cborDecode } from "cbor2";
import { type Hex, encodeAbiParameters, hexToBytes, toHex } from "viem";
import {
  type AttestationBody,
  AttestationBodySchema,
  type AttestationEnvelope,
  type PinnedFields,
} from "./envelope.js";

/** Section tag bytes per docs/ATTESTATION.md §4 — 16-bit big-endian. */
const SECTION = {
  BODY: 0x0100,
  SIG: 0x0200,
  QUOTE: 0x0300,
  PINNED: 0x0400,
} as const;

const SIG_LEN = 65;
const PINNED_LEN = 13 * 32; // abi.encode of 13 fields, padded to 32 each = 416. Wait: see below.

/**
 * Encode an AttestationEnvelope to wire format.
 * Layout: [tag:u16][len:u16][bytes...] x 4 sections.
 */
export function encodeEnvelope(env: AttestationEnvelope): Uint8Array {
  AttestationBodySchema.parse(env.body);
  const body = encodeBodyCBOR(env.body);
  const sig = hexToBytes(env.signature);
  if (sig.length !== SIG_LEN) {
    throw new Error(`signature must be ${SIG_LEN} bytes, got ${sig.length}`);
  }
  const quote = hexToBytes(env.teeQuote);
  const pinned = encodePinned(env.pinned);

  const parts: Array<[number, Uint8Array]> = [
    [SECTION.BODY, body],
    [SECTION.SIG, sig],
    [SECTION.QUOTE, quote],
    [SECTION.PINNED, pinned],
  ];

  let total = 0;
  for (const [, b] of parts) total += 4 + b.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const [tag, b] of parts) {
    if (b.length > 0xffff) throw new Error("section too large for u16 length");
    out[off++] = (tag >> 8) & 0xff;
    out[off++] = tag & 0xff;
    out[off++] = (b.length >> 8) & 0xff;
    out[off++] = b.length & 0xff;
    out.set(b, off);
    off += b.length;
  }
  return out;
}

export function decodeEnvelope(envelope: Uint8Array): AttestationEnvelope {
  let off = 0;
  const body = readSection(envelope, off, SECTION.BODY);
  off = body.next;
  const sig = readSection(envelope, off, SECTION.SIG);
  off = sig.next;
  if (sig.bytes.length !== SIG_LEN) throw new Error("signature length");
  const quote = readSection(envelope, off, SECTION.QUOTE);
  off = quote.next;
  const pinned = readSection(envelope, off, SECTION.PINNED);

  return {
    body: decodeBodyCBOR(body.bytes),
    signature: toHex(sig.bytes),
    teeQuote: toHex(quote.bytes),
    pinned: decodePinned(pinned.bytes),
  };
}

function readSection(blob: Uint8Array, cursor: number, expectedTag: number) {
  if (cursor + 4 > blob.length) throw new Error(`truncated section tag=${expectedTag}`);
  const tag = (blob[cursor]! << 8) | blob[cursor + 1]!;
  if (tag !== expectedTag) throw new Error(`bad tag at offset ${cursor}: ${tag}`);
  const len = (blob[cursor + 2]! << 8) | blob[cursor + 3]!;
  const start = cursor + 4;
  const end = start + len;
  if (end > blob.length) throw new Error("truncated section payload");
  return { bytes: blob.subarray(start, end), next: end };
}

const cborKey = {
  version: "version",
  agentId: "agent_id",
  mandateId: "mandate_id",
  decisionId: "decision_id",
  blockCommit: "block_commit",
  expiresAt: "expires_at",
  modelHash: "model_hash",
  promptHash: "prompt_hash",
  inputsRoot: "inputs_root",
  outputsRoot: "outputs_root",
  calldataHash: "calldata_hash",
  venue: "venue",
  assetIn: "asset_in",
  assetOut: "asset_out",
  amountIn: "amount_in",
  minAmountOut: "min_amount_out",
  riskCheck: "risk_check",
  nonce: "nonce",
} as const;

function encodeBodyCBOR(body: AttestationBody): Uint8Array {
  const map = new Map<string, unknown>();
  map.set(cborKey.version, body.version);
  map.set(cborKey.agentId, body.agentId);
  map.set(cborKey.mandateId, hexToBytes(body.mandateId as Hex));
  map.set(cborKey.decisionId, hexToBytes(body.decisionId as Hex));
  map.set(cborKey.blockCommit, body.blockCommit);
  map.set(cborKey.expiresAt, body.expiresAt);
  map.set(cborKey.modelHash, hexToBytes(body.modelHash as Hex));
  map.set(cborKey.promptHash, hexToBytes(body.promptHash as Hex));
  map.set(cborKey.inputsRoot, hexToBytes(body.inputsRoot as Hex));
  map.set(cborKey.outputsRoot, hexToBytes(body.outputsRoot as Hex));
  map.set(cborKey.calldataHash, hexToBytes(body.calldataHash as Hex));
  map.set(cborKey.venue, hexToBytes(body.venue as Hex));
  map.set(cborKey.assetIn, hexToBytes(body.assetIn as Hex));
  map.set(cborKey.assetOut, hexToBytes(body.assetOut as Hex));
  map.set(cborKey.amountIn, body.amountIn);
  map.set(cborKey.minAmountOut, body.minAmountOut);
  map.set(cborKey.riskCheck, body.riskCheck);
  map.set(cborKey.nonce, body.nonce);
  return cborEncode(map);
}

function decodeBodyCBOR(bytes: Uint8Array): AttestationBody {
  const m = cborDecode(bytes) as Map<string, unknown>;
  const get = <T>(k: string): T => {
    if (!m.has(k)) throw new Error(`missing CBOR key: ${k}`);
    return m.get(k) as T;
  };
  const toHex32 = (v: unknown): Hex => toHex(v as Uint8Array, { size: 32 });
  const toHex20 = (v: unknown): Hex => toHex(v as Uint8Array, { size: 20 });
  const body: AttestationBody = {
    version: 1,
    agentId: BigInt(get<bigint | number>(cborKey.agentId)),
    mandateId: toHex32(get(cborKey.mandateId)),
    decisionId: toHex32(get(cborKey.decisionId)),
    blockCommit: BigInt(get<bigint | number>(cborKey.blockCommit)),
    expiresAt: BigInt(get<bigint | number>(cborKey.expiresAt)),
    modelHash: toHex32(get(cborKey.modelHash)),
    promptHash: toHex32(get(cborKey.promptHash)),
    inputsRoot: toHex32(get(cborKey.inputsRoot)),
    outputsRoot: toHex32(get(cborKey.outputsRoot)),
    calldataHash: toHex32(get(cborKey.calldataHash)),
    venue: toHex20(get(cborKey.venue)),
    assetIn: toHex20(get(cborKey.assetIn)),
    assetOut: toHex20(get(cborKey.assetOut)),
    amountIn: BigInt(get<bigint | number>(cborKey.amountIn)),
    minAmountOut: BigInt(get<bigint | number>(cborKey.minAmountOut)),
    riskCheck: Number(get<bigint | number>(cborKey.riskCheck)),
    nonce: BigInt(get<bigint | number>(cborKey.nonce)),
  };
  return AttestationBodySchema.parse(body);
}

const PINNED_ABI = [
  { type: "uint256", name: "agentId" },
  { type: "bytes32", name: "mandateId" },
  { type: "bytes32", name: "decisionId" },
  { type: "uint64", name: "blockCommit" },
  { type: "uint64", name: "expiresAt" },
  { type: "bytes32", name: "modelHash" },
  { type: "bytes32", name: "promptHash" },
  { type: "bytes32", name: "inputsRoot" },
  { type: "bytes32", name: "outputsRoot" },
  { type: "bytes32", name: "calldataHash" },
  { type: "address", name: "venue" },
  { type: "uint16", name: "riskCheck" },
  { type: "uint64", name: "nonce" },
] as const;

function encodePinned(p: PinnedFields): Uint8Array {
  const hex = encodeAbiParameters(PINNED_ABI, [
    p.agentId,
    p.mandateId,
    p.decisionId,
    p.blockCommit,
    p.expiresAt,
    p.modelHash,
    p.promptHash,
    p.inputsRoot,
    p.outputsRoot,
    p.calldataHash,
    p.venue,
    p.riskCheck,
    p.nonce,
  ]);
  return hexToBytes(hex);
}

function decodePinned(bytes: Uint8Array): PinnedFields {
  const hex = toHex(bytes);
  // viem doesn't export a direct ABI decoder for our encoding helper, so we use decodeAbiParameters
  // lazily via dynamic import to avoid pulling it into bundles that don't need it.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { decodeAbiParameters } = require("viem") as typeof import("viem");
  const [
    agentId,
    mandateId,
    decisionId,
    blockCommit,
    expiresAt,
    modelHash,
    promptHash,
    inputsRoot,
    outputsRoot,
    calldataHash,
    venue,
    riskCheck,
    nonce,
  ] = decodeAbiParameters(PINNED_ABI, hex);
  return {
    agentId,
    mandateId,
    decisionId,
    blockCommit,
    expiresAt,
    modelHash,
    promptHash,
    inputsRoot,
    outputsRoot,
    calldataHash,
    venue,
    riskCheck,
    nonce,
  };
}
