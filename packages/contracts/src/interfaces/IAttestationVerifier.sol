// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title IAttestationVerifier
/// @notice Validates Argus attestations: TEE quote, signature, replay, mandate compliance.
/// @dev See docs/ATTESTATION.md for the canonical envelope spec.
interface IAttestationVerifier {
    /// @dev Codes returned in `failureCode` when `verify` rejects. Single-source-of-truth for
    ///      slash-reason routing in `SlashController`.
    enum FailureCode {
        NONE,
        MALFORMED,
        QUOTE_INVALID,
        SIGNATURE_INVALID,
        ENCLAVE_NOT_REGISTERED,
        MODEL_DRIFT,
        PROMPT_DRIFT,
        CALLDATA_MISMATCH,
        MANDATE_MISMATCH,
        RISK_BIT_UNSET,
        BLOCK_EXPIRED,
        REPLAYED,
        NONCE_REGRESSED
    }

    /// @notice Decoded attestation header (cheap fields the verifier exposes after a successful verify).
    struct Header {
        uint256 agentId;
        bytes32 mandateId;
        bytes32 decisionId;
        uint64 blockCommit;
        uint64 expiresAt;
        bytes32 calldataHash;
        address venue;
        uint16 riskCheck;
    }

    event EnclaveRegistered(uint256 indexed agentId, bytes32 indexed enclaveDigest, address signer);
    event EnclaveRotated(uint256 indexed agentId, address oldSigner, address newSigner, uint256 cooldownEnd);
    event AttestationVerified(uint256 indexed agentId, bytes32 indexed decisionId, bytes32 mandateId);
    event AttestationRejected(uint256 indexed agentId, FailureCode code);

    error AttestationMalformed();
    error AttestationReplayed();
    error AttestationExpired();
    error EnclaveNotRegistered();
    error InvalidQuote();
    error InvalidSignature();
    error CalldataMismatch();
    error MandateMismatch();
    error RiskBitUnset(uint8 bitIndex);
    error NonceRegressed();

    /// @notice Verify an attestation envelope.
    /// @param attestation Packed wire-format envelope (see ATTESTATION.md §4).
    /// @param calldataPreimage The exact calldata being executed; verifier hashes and matches `calldata_hash`.
    /// @param mandateId The vault's mandate; verifier rejects on mismatch.
    /// @param requiredRiskBits Bitmask of `risk_check` bits that MUST be set.
    /// @return header Decoded header for use by downstream contracts (executor, oracle).
    function verify(
        bytes calldata attestation,
        bytes calldata calldataPreimage,
        bytes32 mandateId,
        uint16 requiredRiskBits
    ) external returns (Header memory header);

    /// @notice Pure variant for off-chain simulation; does not consume nonce.
    function dryRun(
        bytes calldata attestation,
        bytes calldata calldataPreimage,
        bytes32 mandateId,
        uint16 requiredRiskBits
    ) external view returns (FailureCode code, Header memory header);

    /// @notice Register a freshly-quoted enclave for an agent. Caller MUST be the agent registry.
    function registerEnclave(uint256 agentId, bytes calldata quote, address signer) external;

    /// @notice Rotate enclave key with cooldown (A9 mitigation).
    function rotateEnclave(uint256 agentId, bytes calldata quote, address newSigner) external;

    /// @notice The signer registered for `agentId` (zero if not registered).
    function signerOf(uint256 agentId) external view returns (address);

    /// @notice Whether `decisionId` has been accepted previously.
    function decisionSeen(bytes32 decisionId) external view returns (bool);
}
