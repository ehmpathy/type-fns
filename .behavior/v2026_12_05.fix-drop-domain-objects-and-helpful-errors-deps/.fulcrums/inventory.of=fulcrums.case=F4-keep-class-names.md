# F4 — the inline keeps helpful-errors' class names and chain: `HelpfulError → BadRequestError → ConstraintError`

## .the fork
- **A** — mirror all three classes under the same names, in the same chain
- **B** — new names (e.g. `TypeFnsError`, `TypeFnsConstraintError`), or a shorter chain that skips `BadRequestError`

## .taken
A, for two readers of the names:
- the message prefix derives from `new.target.name`: `✋ ConstraintError: a frozen Set refuses .add()`. sdk-aws-lambda's `getIsFrozenMutatorRefusal` matches on message text, and 58 snapshot lines pin it
- sdk-aws-lambda's `getIsConstraintError` (`genLambdaEndpoint/middleware/getIsConstraintError.ts:53`) falls back to `error.name`, then to each class name up the prototype chain, for `ConstraintError` or `BadRequestError`. once `instanceof` fails (case=5), that fallback is what classifies a type-fns constraint. a chain without `BadRequestError` would still pass on `ConstraintError`, but a reader that checks only `BadRequestError` — the backwards-compat name — would miss it

## .rework
clean. a rename of internal classes plus a re-snapshot.

## .confidence — 85%, why not higher
same-named classes in one process can confuse a reader of a stack trace. the classes stay internal (no export), which bounds it.

## .where
`src/errors/{HelpfulError,BadRequestError,ConstraintError}.ts`.

## .verdict
answered by logic, no commander verdict owed: the message prefix and the name-based classifier both read these names. kept here so the commander can read the fork.
