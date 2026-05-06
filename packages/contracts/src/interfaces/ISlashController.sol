// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title ISlashController
/// @notice Single chokepoint for slashing. Authorized callers (verifier, vaults, oracle) submit
///         a reason; controller routes the slash to the relevant vault and to the InsurancePool.
interface ISlashController {
    enum Reason {
        NONE,
        INVALID_ATTESTATION,    // 100% bond
        MANDATE_BREACH,         //  50% bond
        DRAWDOWN_BREACH,        //  25% bond
        EMERGENCY_UNWIND,       //  25% bond, AUM-share scaled
        GOVERNANCE_DISPUTE      //   0–100% bond, governance call
    }

    struct SlashRecord {
        uint256 agentId;
        address vault;
        Reason reason;
        uint256 bps;
        uint256 amountSlashed;
        uint64 timestamp;
        bytes32 evidence; // tx hash or attestation digest
    }

    event Slashed(
        uint256 indexed agentId,
        address indexed vault,
        Reason indexed reason,
        uint256 bps,
        uint256 amount,
        bytes32 evidence
    );
    event ChallengeOpened(uint256 indexed slashId, uint256 indexed agentId, address challenger);
    event ChallengeResolved(uint256 indexed slashId, bool upheld);

    error NotAuthorized();
    error InvalidReason();
    error ChallengeWindowClosed();

    /// @notice Slash a bond. Callable by the verifier, the originating vault, or governance.
    function slash(
        address vault,
        uint256 agentId,
        Reason reason,
        bytes32 evidence
    ) external returns (uint256 slashId, uint256 amount);

    /// @notice Open a 14-day challenge against a slash. Posts a challenger bond.
    function challenge(uint256 slashId) external;

    /// @notice Governance resolves a challenge.
    function resolveChallenge(uint256 slashId, bool upheld) external;

    /// @notice Read a slash record.
    function records(uint256 slashId) external view returns (SlashRecord memory);
}
