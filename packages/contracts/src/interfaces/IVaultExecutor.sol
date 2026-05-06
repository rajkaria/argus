// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title IVaultExecutor
/// @notice Single chokepoint between agents and venues. Holds no funds — pulls from vault
///         on demand, calls venue, returns proceeds. Verifies attestations before any pull.
interface IVaultExecutor {
    event Executed(
        address indexed vault,
        uint256 indexed agentId,
        bytes32 indexed decisionId,
        address venue,
        uint256 amountIn,
        uint256 amountOut
    );
    event ExecutionRejected(address indexed vault, uint256 indexed agentId, uint8 failureCode);

    error VaultNotRecognized();
    error VenueNotAllowed();
    error AmountOutBelowMin();
    error CallFailed();

    /// @notice Execute an attested decision against `venue`.
    /// @dev Caller MUST be the agent's runtime. Internally calls `vault.executeAttested(...)`.
    function execute(
        address vault,
        uint256 agentId,
        bytes calldata attestation,
        bytes calldata calldataPreimage,
        address venue,
        uint256 amountIn,
        uint256 minAmountOut
    ) external returns (uint256 amountOut);
}
