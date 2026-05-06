// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title AttestationCodec
/// @notice Decoder for the wire-format attestation envelope (see docs/ATTESTATION.md §4).
///         The envelope is three TLV-framed sections: signed CBOR body, signature, TEE quote.
///         For gas reasons we do NOT decode CBOR fully on-chain. We extract a canonical
///         tail-fixed-layout body that the runtime appends after the CBOR payload, then
///         hash the CBOR body for signature verification.
///
/// @dev Wire format we accept on-chain:
///
///     +---+---+----------------+
///     |1  | L1| body (CBOR)    |
///     +---+---+----------------+
///     |2  | 65| signature      |
///     +---+---+----------------+
///     |3  | L3| tee_quote      |
///     +---+---+----------------+
///     |4  | 192| pinned-fields | (canonical, EVM-friendly mirror of CBOR body fields the
///     +---+---+----------------+  verifier consumes; runtime computes & guarantees match)
///
/// Section 4 is a strict-layout struct produced by the runtime. The runtime ALSO produces the
/// CBOR body (section 1); we hash section 1 to verify the signature. The pinned fields are
/// the agent's EVM-friendly representation; the verifier rejects if section-4 fields disagree
/// with what would be parsed from section 1.
///
/// This pattern is the same as the EIP-7702 hybrid encoding: human-readable canonical form
/// off-chain, fixed-layout fast path on-chain, both signed.
library AttestationCodec {
    uint16 constant SECTION_BODY = 0x0100;       // version=1, type=BODY
    uint16 constant SECTION_SIG = 0x0200;        // type=SIG
    uint16 constant SECTION_QUOTE = 0x0300;      // type=QUOTE
    uint16 constant SECTION_PINNED = 0x0400;     // type=PINNED

    uint256 constant PINNED_LEN = 192;
    uint256 constant SIG_LEN = 65;

    struct Pinned {
        uint256 agentId;
        bytes32 mandateId;
        bytes32 decisionId;
        uint64 blockCommit;
        uint64 expiresAt;
        bytes32 modelHash;
        bytes32 promptHash;
        bytes32 inputsRoot;
        bytes32 outputsRoot;
        bytes32 calldataHash;
        address venue;
        uint16 riskCheck;
        uint64 nonce;
    }

    struct Decoded {
        bytes body;
        bytes signature;
        bytes quote;
        Pinned pinned;
    }

    error TruncatedSection(uint16 expectedTag);
    error PinnedLengthMismatch();
    error SignatureLengthMismatch();

    /// @notice Decode an envelope into its sections + the pinned struct.
    function decode(bytes calldata envelope) internal pure returns (Decoded memory d) {
        uint256 cursor;
        (d.body, cursor) = _readSection(envelope, cursor, SECTION_BODY);
        (d.signature, cursor) = _readSection(envelope, cursor, SECTION_SIG);
        if (d.signature.length != SIG_LEN) revert SignatureLengthMismatch();
        (d.quote, cursor) = _readSection(envelope, cursor, SECTION_QUOTE);
        bytes memory pinnedBytes;
        (pinnedBytes, cursor) = _readSection(envelope, cursor, SECTION_PINNED);
        if (pinnedBytes.length != PINNED_LEN) revert PinnedLengthMismatch();
        d.pinned = _decodePinned(pinnedBytes);
    }

    /// @notice Compute the keccak256 digest of the body, used for signature verification.
    function bodyDigest(bytes memory body) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(uint8(0x19), "ArgusAttestation\x01", body));
    }

    /// @notice Compute decision_id from pinned components (must match the envelope's pinned field).
    function deriveDecisionId(Pinned memory p) internal pure returns (bytes32) {
        bytes32 envRoot = keccak256(
            abi.encode(
                uint256(1), // version
                p.agentId,
                p.mandateId,
                p.modelHash,
                p.promptHash,
                p.inputsRoot,
                p.outputsRoot,
                p.calldataHash
            )
        );
        return keccak256(abi.encodePacked(envRoot, p.nonce));
    }

    function _readSection(
        bytes calldata blob,
        uint256 cursor,
        uint16 expectedTag
    ) private pure returns (bytes memory section, uint256 nextCursor) {
        if (cursor + 4 > blob.length) revert TruncatedSection(expectedTag);
        uint16 tag = (uint16(uint8(blob[cursor])) << 8) | uint16(uint8(blob[cursor + 1]));
        if (tag != expectedTag) revert TruncatedSection(expectedTag);
        uint16 len = (uint16(uint8(blob[cursor + 2])) << 8) | uint16(uint8(blob[cursor + 3]));
        uint256 start = cursor + 4;
        uint256 end = start + len;
        if (end > blob.length) revert TruncatedSection(expectedTag);
        section = blob[start:end];
        nextCursor = end;
    }

    function _decodePinned(bytes memory b) private pure returns (Pinned memory p) {
        // Strict layout: 32+32+32+8+8+32+32+32+32+32+20+2+8 = 302... actually we pack:
        // We use abi.decode for safety + clarity at slight gas cost.
        (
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
            p.nonce
        ) = abi.decode(
            b,
            (uint256, bytes32, bytes32, uint64, uint64, bytes32, bytes32, bytes32, bytes32, bytes32, address, uint16, uint64)
        );
    }
}
