// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title IInsurancePool
/// @notice Reserve of slashed bonds + protocol fees, paid out to depositors harmed by agent
///         misbehavior beyond what bond slashing alone covers.
interface IInsurancePool {
    struct Claim {
        address claimant;
        address vault;
        uint128 amountRequested;
        uint128 amountPaid;
        uint64 filedAt;
        bool resolved;
        bytes32 evidence;
    }

    event Funded(address indexed from, uint256 amount, bytes32 source);
    event ClaimFiled(uint256 indexed claimId, address indexed claimant, uint256 amount);
    event ClaimResolved(uint256 indexed claimId, uint256 paid);
    event PerClaimCapUpdated(uint256 newCapBps);

    error PoolEmpty();
    error ClaimWindowClosed();
    error PerClaimCapExceeded();
    error AlreadyResolved();

    /// @notice Deposit slashed bond or fee revenue into the pool.
    function fund(uint256 amount, bytes32 source) external;

    /// @notice File a claim with on-chain evidence pointer.
    function fileClaim(address vault, uint256 amount, bytes32 evidence) external returns (uint256 claimId);

    /// @notice Governance resolves a claim. Caps each payout to `perClaimCapBps` of pool size.
    function resolveClaim(uint256 claimId, uint256 amountToPay) external;

    function balance() external view returns (uint256);
    function perClaimCapBps() external view returns (uint16);
}
