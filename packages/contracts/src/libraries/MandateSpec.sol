// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title MandateSpec library
/// @notice On-chain representation + canonical hashing of a mandate's spec. The hash anchors
///         the mandate identity and is used by the verifier to bind attestations to a mandate.
library MandateSpec {
    /// @dev On-chain storage form. The off-chain canonical form is JSON; the hash anchored
    ///      on-chain is `keccak256(canonical JSON bytes)`.
    struct Spec {
        address underlying;           // e.g., USDY
        address bondAsset;            // USDC by default
        uint128 bondMin;              // floor in bondAsset units
        uint64 bondCurveK;            // curve coefficient: bond = floor + k * sqrt(aum)
        int16 targetApyMinBps;
        int16 targetApyMaxBps;
        uint16 maxDrawdownBps;
        uint16 maxPositionPctBps;     // bps of vault per position
        uint16 maxOracleSkewBps;
        uint16 maxSlippageBps;
        uint32 rebalanceWindow;       // seconds
        uint32 unwindWindow;          // seconds (default 86_400)
        uint32 maxOracleAge;          // seconds
        uint32 maxBlockDrift;         // blocks
        uint16 requiredRiskBits;      // bitmask, see ATTESTATION.md §3
        uint128 totalAumCap;          // safety net during self-audit phases
        uint128 perDepositorCap;
        bool kycRequired;
        address governance;
        address[] allowedVenues;
        address[] allowedAssets;
        address[] blockedAddresses;
        address[] oracleSet;
    }

    /// @notice Validate a spec is internally consistent. Reverts on failure.
    function validate(Spec memory s) internal pure {
        require(s.underlying != address(0), "MandateSpec: underlying=0");
        require(s.bondAsset != address(0), "MandateSpec: bondAsset=0");
        require(s.bondMin > 0, "MandateSpec: bondMin=0");
        require(s.targetApyMinBps <= s.targetApyMaxBps, "MandateSpec: apy band inverted");
        require(s.maxDrawdownBps > 0 && s.maxDrawdownBps <= 10_000, "MandateSpec: drawdown");
        require(s.maxPositionPctBps > 0 && s.maxPositionPctBps <= 10_000, "MandateSpec: posPct");
        require(s.maxOracleSkewBps <= 10_000, "MandateSpec: oracleSkew");
        require(s.maxSlippageBps <= 10_000, "MandateSpec: slippage");
        require(s.unwindWindow >= 60, "MandateSpec: unwindWindow<60s");
        require(s.maxOracleAge > 0, "MandateSpec: oracleAge=0");
        require(s.requiredRiskBits != 0, "MandateSpec: no required risk bits");
        require(s.allowedVenues.length > 0, "MandateSpec: no venues");
        require(s.allowedAssets.length > 0, "MandateSpec: no assets");
        require(s.oracleSet.length >= 2, "MandateSpec: need 2+ oracles");
        require(s.governance != address(0), "MandateSpec: governance=0");
        if (s.kycRequired) {
            // bit 11 (KYC_OK) must be required if KYC enforced
            require((s.requiredRiskBits & (1 << 11)) != 0, "MandateSpec: KYC bit not required");
        }
    }

    /// @notice Canonical on-chain hash of a Spec. NOTE: this is *not* the canonical JSON hash;
    ///         the JSON hash is the source of truth and is anchored separately at vault deploy.
    function packedHash(Spec memory s) internal pure returns (bytes32) {
        return keccak256(
            abi.encode(
                s.underlying,
                s.bondAsset,
                s.bondMin,
                s.bondCurveK,
                s.targetApyMinBps,
                s.targetApyMaxBps,
                s.maxDrawdownBps,
                s.maxPositionPctBps,
                s.maxOracleSkewBps,
                s.maxSlippageBps,
                s.rebalanceWindow,
                s.unwindWindow,
                s.maxOracleAge,
                s.maxBlockDrift,
                s.requiredRiskBits,
                s.totalAumCap,
                s.perDepositorCap,
                s.kycRequired,
                s.governance,
                keccak256(abi.encode(s.allowedVenues)),
                keccak256(abi.encode(s.allowedAssets)),
                keccak256(abi.encode(s.blockedAddresses)),
                keccak256(abi.encode(s.oracleSet))
            )
        );
    }

    /// @notice Whether a venue is in the allowed set.
    function isVenueAllowed(Spec memory s, address venue) internal pure returns (bool) {
        for (uint256 i; i < s.allowedVenues.length; ++i) {
            if (s.allowedVenues[i] == venue) return true;
        }
        return false;
    }

    /// @notice Whether an asset is in the allowed set.
    function isAssetAllowed(Spec memory s, address asset) internal pure returns (bool) {
        for (uint256 i; i < s.allowedAssets.length; ++i) {
            if (s.allowedAssets[i] == asset) return true;
        }
        return false;
    }

    /// @notice Whether an address is blocked.
    function isBlocked(Spec memory s, address a) internal pure returns (bool) {
        for (uint256 i; i < s.blockedAddresses.length; ++i) {
            if (s.blockedAddresses[i] == a) return true;
        }
        return false;
    }

    /// @notice Bond required for a given AUM under this mandate's curve.
    function bondRequired(Spec memory s, uint256 aum) internal pure returns (uint256) {
        // bond = bondMin + bondCurveK * sqrt(aum)  (integer sqrt; aum in bondAsset units)
        return uint256(s.bondMin) + uint256(s.bondCurveK) * _sqrt(aum);
    }

    function _sqrt(uint256 x) private pure returns (uint256 y) {
        if (x == 0) return 0;
        uint256 z = (x + 1) / 2;
        y = x;
        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
    }
}
