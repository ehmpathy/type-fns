# F2 — release level: feat (minor) vs fix (patch)

## .fork
- `fix(deps)`: a patch, 1.21.6, as S1 expects (both releases are patches)
- `feat(deps)`: a minor, 1.22.0. the branch is bound to the feat level, and `git.commit.set` refuses a `fix` header on it

## .taken
`feat(deps)`. the bind sets the level for this upgrade branch, and the upgrade itself ships features (typescript 7, new ci). a minor breaks no consumer: `^1` ranges take it, and helpful-errors and domain-objects pin exact versions, so each bumps by hand either way.

## .rework
clean: rebind the branch level to fix (`rhx git.commit.bind`), then retitle the pr. squash merge reads the pr title, so no commit rewrite.

## .confidence
75%. S1 named patches as a benefit of the edge choice (no break), not as a release-level mandate; a minor keeps that benefit.

## .where
the commit header and the pr title of this branch

## .verdict
ruled (S2): feat, a minor release, as taken.
