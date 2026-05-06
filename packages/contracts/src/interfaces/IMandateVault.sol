// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {IERC4626} from "@openzeppelin/contracts/interfaces/IERC4626.sol";

/// @title IMandateVault
/// @notice ERC-4626 + ERC-7540 (async redeem) vault for a single mandate. Manages an agent
///         roster, holds bonds, gates execution through `VaultExecutor`.
interface IMandateVault is IERC4626 {
    struct AgentSlot {
        uint128 bond;
        uint64 joinedAt;
        uint64 lastDecisionBlock;
        bool active;
    }

    struct RedemptionRequest {
        address owner;
        uint128 shares;
        uint64 requestedAt;
        uint64 unwindBy;
        bool claimed;
        uint128 assetsOwed;
    }

    event AgentRegistered(uint256 indexed agentId, uint256 bond);
    event AgentRetired(uint256 indexed agentId, uint256 bondReturned);
    event AgentBondTopUp(uint256 indexed agentId, uint256 amount);
    event RedeemRequested(uint256 indexed requestId, address indexed owner, uint256 shares);
    event RedeemClaimed(uint256 indexed requestId, address indexed owner, uint256 assets);
    event EmergencyRedeemed(uint256 indexed requestId, address indexed owner, uint256 assets, uint256 slippageBps);
    event Paused();
    event Unpaused();

    error AgentNotRegistered();
    error InsufficientBond();
    error MandateBreach(uint16 missingRiskBit);
    error RedeemNotReady();
    error AlreadyClaimed();
    error VaultPaused();
    error CapExceeded();

    /// @notice The mandate ID this vault is bound to (immutable).
    function mandateId() external view returns (bytes32);

    /// @notice The mandate spec hash anchored on-chain (matches `mandateId`).
    function mandateSpecHash() external view returns (bytes32);

    /// @notice Register a new agent into this vault by escrowing `bond` USDC.
    function registerAgent(uint256 agentId, uint256 bond) external;

    /// @notice Retire an active agent and return its remaining bond.
    function retireAgent(uint256 agentId) external;

    /// @notice Top-up an agent's bond (e.g., to satisfy AUM-scaled bond curve).
    function topUpBond(uint256 agentId, uint256 amount) external;

    /// @notice Read bond/active state for an agent in this vault.
    function agentSlot(uint256 agentId) external view returns (AgentSlot memory);

    /// @notice Execute an attested decision. Verifies, then forwards calldata to venue.
    /// @dev MUST be called by `VaultExecutor`. Reverts pull all bond escrow on slash path.
    function executeAttested(
        uint256 agentId,
        bytes calldata attestation,
        bytes calldata calldataPreimage,
        address venue,
        uint256 amountIn,
        uint256 minAmountOut
    ) external returns (uint256 amountOut);

    /// @notice Slash an agent's bond. Callable only by `SlashController`.
    function slash(uint256 agentId, uint256 bps, bytes32 reason) external returns (uint256 slashed);

    /// @notice ERC-7540: request a redeem; queued for unwind.
    function requestRedeem(uint256 shares, address owner) external returns (uint256 requestId);

    /// @notice ERC-7540: claim a queued redeem after the agents have unwound their share.
    function redeem(uint256 requestId) external returns (uint256 assets);

    /// @notice Force-liquidate a queued redeem after `unwind_window` expires (A7 mitigation).
    function emergencyRedeem(uint256 requestId, uint256 maxSlippageBps) external returns (uint256 assets);

    /// @notice Pause flag (A14, A16).
    function paused() external view returns (bool);
}
