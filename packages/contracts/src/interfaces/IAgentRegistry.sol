// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title IAgentRegistry
/// @notice ERC-8004 agent identity registry. One NFT per agent. Holds the bind between
///         agent identity, enclave signing key, model commitment, and bond reference.
interface IAgentRegistry {
    struct Commitments {
        bytes32 modelHash;      // sha256 of weights manifest
        bytes32 promptHash;     // merkle root of system+user+tools
        string metadataURI;     // IPFS CID for human-readable agent profile
        uint64 committedAt;     // block at which this commitment was made
    }

    event AgentMinted(uint256 indexed agentId, address indexed owner, bytes32 enclaveDigest);
    event CommitmentsUpdated(uint256 indexed agentId, bytes32 modelHash, bytes32 promptHash);
    event MetadataUpdated(uint256 indexed agentId, string metadataURI);

    error NotAgentOwner();
    error AgentAlreadyExists();
    error CommitmentLocked();

    /// @notice Mint a new agent identity. Quote MUST be valid; verifier will register the enclave.
    /// @return agentId The minted ERC-8004 token ID.
    function mintAgent(
        address owner,
        bytes32 modelHash,
        bytes32 promptHash,
        string calldata metadataURI,
        bytes calldata quote,
        address signer
    ) external returns (uint256 agentId);

    /// @notice Update model+prompt commitments. Locked while agent has an active bond on any vault.
    function updateCommitments(uint256 agentId, bytes32 modelHash, bytes32 promptHash) external;

    /// @notice Update only metadata URI. Always allowed.
    function setMetadataURI(uint256 agentId, string calldata uri) external;

    /// @notice Read commitments for an agent.
    function commitmentsOf(uint256 agentId) external view returns (Commitments memory);

    /// @notice Whether `agentId` exists and is owned.
    function exists(uint256 agentId) external view returns (bool);

    /// @notice Owner of an agent (ERC-721 `ownerOf` proxy).
    function ownerOf(uint256 agentId) external view returns (address);
}
