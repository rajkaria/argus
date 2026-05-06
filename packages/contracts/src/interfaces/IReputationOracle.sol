// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title IReputationOracle
/// @notice Aggregates verified attestations and observed P&L into a per-(agent, mandate) score.
///         Score formula is open and replicable; on-chain we store only inputs + the snapshot CID.
interface IReputationOracle {
    struct Snapshot {
        int128 sharpe90d;        // signed, 1e9-fixed
        int128 sortino90d;       // signed, 1e9-fixed
        uint64 attestSuccessBps; // 0–10000
        uint32 slashCount180d;
        uint32 breachCount180d;
        uint128 bondedStake;     // USDC, 1e6
        int256 score;            // 1e9-fixed, computed from above + governance weights
        bytes32 cid;             // IPFS CID of the full reputation document
        uint64 takenAt;          // block timestamp
    }

    struct Weights {
        int32 wSharpe;
        int32 wSortino;
        int32 wAttestRate;
        int32 wSlash;
        int32 wBreach;
        int32 wStake;
    }

    event SnapshotPosted(uint256 indexed agentId, bytes32 indexed mandateId, int256 score, bytes32 cid);
    event WeightsUpdated(bytes32 indexed mandateId, Weights weights);
    event PnLRecorded(uint256 indexed agentId, bytes32 indexed mandateId, int256 pnl);
    event DrawdownBreached(uint256 indexed agentId, bytes32 indexed mandateId, uint256 drawdownBps);

    error NotKeeper();
    error InvalidWeights();
    error StaleSnapshot();

    /// @notice Latest snapshot for an (agent, mandate) pair. Score is the publicly-replicable scalar.
    function snapshotOf(uint256 agentId, bytes32 mandateId) external view returns (Snapshot memory);

    /// @notice Convenience getter for the score (used by allocator + readers).
    function score(uint256 agentId, bytes32 mandateId) external view returns (int256);

    /// @notice Keeper posts a new snapshot. Hash check ensures the CID committed to was reachable.
    function postSnapshot(
        uint256 agentId,
        bytes32 mandateId,
        Snapshot calldata snap
    ) external;

    /// @notice Record an observed P&L event from a closed position.
    function recordPnL(uint256 agentId, bytes32 mandateId, int256 pnl) external;

    /// @notice Read current governance weights for a mandate.
    function weightsOf(bytes32 mandateId) external view returns (Weights memory);

    /// @notice Update weights for a mandate. Governance-gated.
    function setWeights(bytes32 mandateId, Weights calldata w) external;
}
