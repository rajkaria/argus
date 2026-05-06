# Security Policy

Argus is a self-audited protocol (see [ADR-0010](docs/DECISIONS.md#adr-0010-audit-posture-self-audit-capped-mainnet-transparent-rollback)). We take vulnerability reports extremely seriously.

## Reporting

For any vulnerability — protocol, runtime, indexer, web, infra — email **security@argus.xyz** (TODO: set up before mainnet) with:

- Description and impact
- Reproduction steps
- Suggested fix (optional)
- Whether you'd like to be credited

We acknowledge within **48 hours**. We aim to publish a fix and post-mortem within 14 days for critical issues.

**Do not file public issues for vulnerabilities.**

## Bounty

Tiered, scaled to mainnet AUM phase ([ROADMAP.md](docs/ROADMAP.md)):

| Phase | Critical | High   | Medium | Low   |
| ----- | -------- | ------ | ------ | ----- |
| M0    | $5,000   | $2,000 | $750   | $250  |
| M1    | $25,000  | $10,000| $3,000 | $750  |
| M2    | $100,000 | $40,000| $10,000| $2,500|
| GA    | $250,000 | $100,000| $25,000| $5,000|

Severity is decided by the Argus team using an adapted Immunefi scale, with public reasoning per claim.

## Scope

In scope:

- All contracts under `packages/contracts/src/`
- The attestation envelope spec (`docs/ATTESTATION.md`)
- The runtime (`packages/runtime/`) when running in TEE production mode
- The indexer's audit-feed signing (`packages/indexer/`)

Out of scope:

- Mock attestor (development-only)
- Mantle DA outages
- Phala Dstack provider outages
- Issues already disclosed in the threat model as accepted (`docs/THREAT_MODEL.md §3`)

## Safe Harbor

Good-faith research is welcome. We commit not to pursue civil or criminal action against researchers who:

- Make a good-faith effort to avoid privacy violations and service disruption
- Test only on testnet, or on the M0/M1 capped mainnet with explicit approval
- Report promptly through the channel above
- Allow us a reasonable disclosure window
