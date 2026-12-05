# F10 — the ride-along changes stay in this pr

## .the fork
peer review r11 blocker.2: the branch carries changes that are not the dep cure, per `git diff origin/main..HEAD`:
- `patches/rhachet@1.55.1.patch`, its `pnpm.patchedDependencies` entry, and its clamp `src/.test/rhachetKeyrackAllOrgFallback.test.ts`
- a rhachet upgrade: rhachet 1.55.1, the role and brain packages, declapract-typescript-ehmpathy 0.51.3, and its `.husky/check.timestamps*.sh` re-stamp
- a `claudeMdExcludes` change in `.claude/settings.of.repo.json`

options:
- **A** — keep them here, named apart from the fix in the pr body
- **B** — split them into a second pr, so a revert of the cure drags none of them along

## .taken
A.
- the patch is the director's call (S2): carry it until ehmpathy/rhachet#913 lands, so a local run reads `@all.test` keys. it serves the local acceptance run, the one that seeds snapshots here
- the husky re-stamp cannot be split from its upgrade: the lock `.husky/check.timestamps.lock.sh` compares the hook's blob id to the one the practice declared, so the hook and its id move together
- the rhachet and declapract bumps are devDependencies: none reaches runtime or `dist/`, and ci ran green against them
- `pnpm.ignorePatchFailures: true` is on `main` already, so a patch that fails to apply fails silent at install. the loud detector is the clamp: it reads the patched probe list in rhachet's dist, so an unapplied patch turns it red

## .rework
moderate: the ride-along files share the one fix commit `4aaa309` with the cure, so a split is a re-commit of two branches, then a rebase of this pr onto the tool branch.

## .confidence — 70%
a split reads cleaner for a revert, and it costs a second pr that this pr's snapshot seed needs first. unconfirmed whether the commander prefers it.

## .verdict
open — for the council. the patch half is the director's call (S2).
