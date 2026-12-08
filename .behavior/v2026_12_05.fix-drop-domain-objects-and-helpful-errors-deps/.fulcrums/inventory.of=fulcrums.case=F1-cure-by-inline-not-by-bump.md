# F1 — cure by inline, not by a bump to helpful-errors 1.7.7

## .the fork
- **A** — inline the two error classes type-fns uses; drop `helpful-errors` from `dependencies`
- **B** — bump `helpful-errors` 1.7.5 → 1.7.7. `npm view helpful-errors@1.7.7` lists zero dependencies, so the published cycle already breaks there

## .taken
A. the wish bounds type-fns as the leaf that "owes no runtime dependency on either package", and its done-means names `npm view type-fns dependencies` clean of both. B leaves `helpful-errors` in that list.

## .rework
clean. B is a one-line `package.json` change plus a revert of the inline files.

## .confidence — 85%, why not higher
B is cheaper, and it alone ends the cycle today. A wins only because the wish names the leaf trait, not just the cycle. a wisher who wanted the cheapest cure could prefer B.

## .where
`package.json` `dependencies`; `src/wrappers/withAssure.ts`; `src/companions/asFrozenDeep.ts`.

## .verdict
ruled — confirmed by the director at the vision gate.
