// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @notice Canonical role identifiers used across protocol contracts.
///         Each role's semantics live in the contract that grants it; this file is the registry
///         so role IDs do not drift between contracts.
library Roles {
    bytes32 internal constant DEFAULT_ADMIN = 0x00;
    bytes32 internal constant GOVERNANCE = keccak256("ARGUS_GOVERNANCE");
    bytes32 internal constant PAUSER = keccak256("ARGUS_PAUSER");
    bytes32 internal constant KEEPER = keccak256("ARGUS_KEEPER");
    bytes32 internal constant SLASHER = keccak256("ARGUS_SLASHER");
    bytes32 internal constant VAULT = keccak256("ARGUS_VAULT");
    bytes32 internal constant EXECUTOR = keccak256("ARGUS_EXECUTOR");
    bytes32 internal constant VERIFIER = keccak256("ARGUS_VERIFIER");
    bytes32 internal constant ALLOCATOR_KEEPER = keccak256("ARGUS_ALLOCATOR_KEEPER");
    bytes32 internal constant FEE_ROUTER = keccak256("ARGUS_FEE_ROUTER");
    bytes32 internal constant INSURANCE_ADMIN = keccak256("ARGUS_INSURANCE_ADMIN");
}
