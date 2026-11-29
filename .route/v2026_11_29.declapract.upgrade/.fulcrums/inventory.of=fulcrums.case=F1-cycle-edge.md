# F1 — which edge of the type-fns ↔ helpful-errors cycle to cut

## .fork
- cut type-fns -> helpful-errors: type-fns ships its own error classes; `instanceof` against helpful-errors' ConstraintError / HelpfulError stops; a major release
- cut helpful-errors -> type-fns: helpful-errors inlines four trivial checks (isPresent.assess, omit, isAFunction, isAPromise); no consumer breaks; patches only

## .taken (best guess, before the verdict)
cut type-fns -> helpful-errors, as a major. it met the first done-when as written (`npm view type-fns dependencies` names neither).

## .rework
clean: no code had landed for the guess; only package.json and the lockfile changed.

## .confidence
60%. the first done-when pointed at type-fns, but the cost (a broken error contract on a base lib) argued for the other edge.

## .where
package.json `dependencies`; src/wrappers/withAssure.ts; src/companions/asFrozenDeep.ts

## .verdict
the wish owner chose (S1): cut helpful-errors -> type-fns. type-fns keeps helpful-errors and drops only domain-objects. the guess was overruled; no work was lost.
