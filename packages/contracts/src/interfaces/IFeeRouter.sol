// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title IFeeRouter
/// @notice Streams performance + management fees from vaults to agents, treasury, insurance pool.
interface IFeeRouter {
    struct FeeSchedule {
        uint16 perfBps;          // performance fee on positive return
        uint16 mgmtBps;          // annualized management fee
        uint16 hwm;              // high-water mark mode (1=on, 0=off)
        uint16 protocolShareBps; // fraction of perf fee that goes to protocol (treasury + insurance)
        uint16 insuranceShareBps;// fraction of protocolShare to insurance pool
    }

    event FeesAccrued(address indexed vault, uint256 indexed agentId, uint256 perfFee, uint256 mgmtFee);
    event FeesDistributed(address indexed vault, uint256 toAgent, uint256 toTreasury, uint256 toInsurance);
    event ScheduleUpdated(address indexed vault, FeeSchedule schedule);

    error NotAuthorized();
    error InvalidSchedule();

    /// @notice Accrue fees from a closed position.
    function accrue(address vault, uint256 agentId, int256 pnl, uint256 dt) external;

    /// @notice Settle accrued fees out to recipients.
    function settle(address vault, uint256 agentId) external;

    function scheduleOf(address vault) external view returns (FeeSchedule memory);
    function setSchedule(address vault, FeeSchedule calldata schedule) external;
}
