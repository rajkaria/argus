# ArgusAttestation v1 — envelope spec

The attestation envelope is the canonical artifact Argus produces. Every on-chain action by an agent is bound to one. This document is normative; encoders and decoders MUST match it byte for byte.

## 1. Encoding

CBOR ([RFC 8949](https://www.rfc-editor.org/rfc/rfc8949)). Deterministic encoding profile (canonical CBOR) per RFC 8949 §4.2.1:

- Map keys sorted lexicographically by encoded form
- Integers in shortest form
- Tags only as enumerated below

The signed payload is the canonical CBOR encoding of the `Attestation` map *minus* the `signature` field. The full envelope is the same map *with* `signature` appended.

## 2. Schema

```
Attestation = {
  version:       uint = 1,
  agent_id:      uint,                   ; ERC-8004 token ID
  mandate_id:    bytes .size 32,         ; keccak256(MandateSpec canonical JSON)
  decision_id:   bytes .size 32,         ; keccak256(env_root || nonce)
  block_commit:  uint,                   ; block number at which agent observed inputs
  expires_at:    uint,                   ; latest block at which executor will accept
  model_hash:    bytes .size 32,         ; sha256 of weights manifest
  prompt_hash:   bytes .size 32,         ; merkle root of {system, user, tools}
  inputs_root:   bytes .size 32,         ; merkle root of all RAG inputs (oracle, state, signals)
  outputs_root:  bytes .size 32,         ; merkle root of tool calls produced
  calldata_hash: bytes .size 32,         ; keccak256 of the EVM calldata to be executed
  venue:         bytes .size 20,         ; address of target contract on Mantle
  asset_in:      bytes .size 20,         ; underlying being moved out of vault
  asset_out:     bytes .size 20,         ; underlying expected back
  amount_in:     uint,                   ; in token-min units
  min_amount_out: uint,                  ; slippage floor
  risk_check:    uint,                   ; 16-bit bitfield, see §3
  tee_quote:     bytes,                  ; raw TDX/Nitro quote bytes
  signature:     bytes .size 65,         ; secp256k1, agent's enclave signing key
}
```

## 3. `risk_check` bitfield

Each bit MUST be set if the corresponding compliance check passed. The verifier rejects if any *required* bit is zero. Required bits per mandate are declared in `MandateSpec.required_risk_bits`.

| Bit | Name                          | Meaning                                                                   |
| --- | ----------------------------- | ------------------------------------------------------------------------- |
| 0   | `VENUE_ALLOWED`               | `venue ∈ MandateSpec.allowed_venues`                                      |
| 1   | `ASSET_ALLOWED`               | both assets ∈ `allowed_assets`                                            |
| 2   | `POSITION_WITHIN_MAX`         | resulting position ≤ `max_position_pct` of vault                          |
| 3   | `ORACLE_FRESH`                | every oracle in `oracle_set` updated within `max_oracle_age`              |
| 4   | `ORACLE_AGREE`                | pairwise skew within `max_oracle_skew_bps`                                |
| 5   | `DRAWDOWN_OK`                 | post-trade simulated drawdown ≤ `max_drawdown_bps`                        |
| 6   | `LIQUIDITY_OK`                | venue liquidity ≥ `liquidity_floor`                                       |
| 7   | `MIN_OUT_REASONABLE`          | `min_amount_out ≥ oracle_price * amount_in * (1 - max_slippage_bps)`      |
| 8   | `BLOCK_FRESH`                 | `block_commit` within `max_block_drift` of current                        |
| 9   | `NONCE_MONOTONIC`             | enclave nonce is strictly increasing                                      |
| 10  | `BLOCKLIST_CLEAN`             | `venue` and counterparties not in `blocked_addresses`                     |
| 11  | `KYC_OK` (institutional only) | depositor satisfies mandate KYC tier                                      |
| 12-15 | reserved                    | MUST be zero                                                              |

## 4. Wire format

```
+--------+--------+----------------+
|  0x01  |  len   | CBOR(payload)  |   <-- signed body
+--------+--------+----------------+
|  0x02  |   65   | signature      |
+--------+--------+----------------+
|  0x03  |  len   | tee_quote      |
+--------+--------+----------------+
```

Magic byte 0x01 is the version tag. `len` is uint16 big-endian. The full envelope is the concatenation. On-chain `AttestationVerifier.verify` accepts this packed form.

## 5. Hashing rules

- `prompt_hash`: standard Merkle tree (binary, sha256, sorted-pair). Leaves are sha256 of (`system`, `user`, `tools[i]`) UTF-8 strings. Single-leaf prompts use the leaf hash directly.
- `inputs_root`: same construction. Each leaf is sha256 of `(source_id || data)` where `source_id` is a UTF-8 string like `"pyth:USDY/USD"`.
- `outputs_root`: each leaf is sha256 of an ABI-encoded tool call.
- `calldata_hash`: keccak256 of the raw calldata (NOT padded). Verifier matches this against the calldata supplied to `executeAttested`.
- `decision_id = keccak256(env_root || nonce)` where:
  - `env_root = keccak256(version || agent_id || mandate_id || model_hash || prompt_hash || inputs_root || outputs_root || calldata_hash)`
  - `nonce` is an enclave-monotonic uint64

## 6. Replay protection

`AttestationVerifier` stores `mapping(bytes32 => bool) seenDecisionIds`. First valid use marks it seen; subsequent verifications revert with `AttestationReplayed`.

## 7. Privacy

The full prompt + inputs are stored encrypted at rest:

- Per-attestation symmetric key generated inside the enclave
- Symmetric key encrypted to the 3-of-5 escrow Safe public key
- Encrypted blob stored on Filecoin with deal CID
- The Filecoin deal CID is included as a non-consensus optional CBOR field `evidence_cid: bytes`

This is the only field that may be omitted on-chain (it is included in DA blob).

## 8. Versioning

Bumping `version` requires a new CBOR schema and new verifier contract. Old verifier contracts remain deployed for replay/audit. Vaults pin verifier version at construction. Migration path: deploy new vault on new attestation version, offer voluntary depositor migration.

## 9. Reference encoder/decoder

Lives in `packages/sdk/src/attestation`. Both encoder and decoder MUST round-trip every fixture in `packages/sdk/test/fixtures/attestation/*.cbor`. CI gate.

## 10. Test vectors

Five canonical fixtures live in `packages/sdk/test/fixtures/attestation/`:

1. `01_pendle_usdy_rollover.cbor` — successful Pendle PT-USDY mandate
2. `02_meth_perp_hedge.cbor` — delta-neutral mETH on perp + spot
3. `03_invalid_signature.cbor` — must be rejected by verifier
4. `04_replayed_decision_id.cbor` — must be rejected on second use
5. `05_mandate_breach_venue.cbor` — must be slashed
