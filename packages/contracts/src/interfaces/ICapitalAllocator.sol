// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title ICapitalAllocator
/// @notice Posts per-(vault, agent) capital weights via commit-reveal. Off-chain Thompson sampler
///         computes; on-chain contract enforces commitment freshness and applies weights.
interface ICapitalAllocator {
    struct Weight {
        uint256 agentId;
        uint64 weightBps; // 0–10_000; sum across roster ≤ 10_000
    }

    event WeightCommitted(address indexed vault, bytes32 indexed commitHash, uint64 commitBlock);
    event WeightApplied(address indexed vault, uint64 appliedBlock, bytes32 commitHash);
    event CommitExpired(address indexed vault, bytes32 commitHash);

    error NotKeeper();
    error CommitNotReady();
    error CommitExpiredErr();
    error CommitMismatch();
    error InvalidWeights();

    /// @notice Keeper commits a hash of the next weight set.
    function commitWeights(address vault, bytes32 commitHash) external;

    /// @notice Reveal and apply weights at least `commitDelay` blocks after the commit.
    function applyWeights(address vault, Weight[] calldata weights, bytes32 nonce) external;

    /// @notice Read current weights for a vault.
    function weightsOf(address vault) external view returns (Weight[] memory);

    /// @notice Block delay between commit and apply (default 5 blocks).
    function commitDelay() external view returns (uint32);

    /// @notice Max blocks before a commit expires (default 300 ≈ 1h on Mantle).
    function commitTimeout() external view returns (uint32);
}
