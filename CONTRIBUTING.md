# Contributing to Argus

Argus is built in public. Pull requests, audits-by-second-eye, and adversarial reviews are all welcome.

## Local setup

```bash
git clone https://github.com/rajkaria/argus.git
cd argus
pnpm install                   # JS deps
cd packages/contracts
forge install foundry-rs/forge-std OpenZeppelin/openzeppelin-contracts OpenZeppelin/openzeppelin-contracts-upgradeable Vectorized/solady
forge build
forge test
```

## Engineering bar (we self-audit, see ADR-0010)

Every PR must:

1. Pass `forge fmt --check`
2. Pass `forge build`
3. Pass `forge test` under the `ci` profile
4. Hold or improve coverage (95% lines / 90% branches floor)
5. Pass `slither` with HIGH = 0
6. Pass `pnpm typecheck` and `pnpm lint`
7. If touching contracts ≥ 200 LoC, link to a covering threat-model entry (or add one)

PRs ≥ 200 LoC are flagged for public second-eye review (issue tag: `review-wanted`). Maintainers may request a 24h cool-off before merge for non-urgent changes.

## Commit conventions

- `feat: …` — new functionality
- `fix: …` — bug fix
- `chore: …` — non-functional change
- `docs: …` — docs only
- `test: …` — tests only
- `audit: …` — security-related
- `refactor: …` — internal-only, no behavior change

Reference the ADR or threat-model row when relevant: `feat(verifier): pin block_commit (ADR-0010, A5)`.

## Threat-model walkthrough

Before tagging a release, walk through every row in `docs/THREAT_MODEL.md` and confirm the covering test is green. This is non-negotiable.

## License

MIT for protocol packages (contracts, sdk, runtime, indexer, tg). Apache-2.0 for the web app. By contributing you agree to license your contribution under the receiving package's license.
