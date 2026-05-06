// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @notice Shared custom errors. Custom errors > revert strings (gas + ABI clarity).
library Errors {
    error Unauthorized();
    error ZeroAddress();
    error ZeroAmount();
    error AlreadyInitialized();
    error NotInitialized();
    error CapExceeded(uint256 requested, uint256 cap);
    error TimelockActive(uint64 readyAt);
    error InvalidConfiguration(bytes32 field);
    error ReentrantCall();
}
