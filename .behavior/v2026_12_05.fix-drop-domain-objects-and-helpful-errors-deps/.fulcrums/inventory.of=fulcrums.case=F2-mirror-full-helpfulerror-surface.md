# F2 — the inline mirrors the full HelpfulError surface

## .the fork
- **A** — mirror every member `AssureIsOfTypeRejectionError` inherits today: `.metadata`, `.code`, `.original`, `toJSON`, `redact`, static `throw`, static `wrap`, static `code`, static `emoji`, and the message format
- **B** — a minimal `Error` subclass that keeps the message text only

## .taken
A. `AssureIsOfTypeRejectionError` is a public export; its `.d.ts` today carries every inherited member. B drops members from a public type, which the wish forbids ("no change to type-fns' public api").

## .rework
clean. the mirror is one internal file; a later trim touches no caller.

## .confidence — 80%, why not higher
`wrap` and `redact` likely have zero callers on this subclass. a smaller mirror could be argued, at the cost of a type-level removal.

## .where
a new internal `src/errors/` home; not exported from `src/index.ts`.

## .verdict
answered by logic, no commander verdict owed: the wish's no-public-api-change bound forbids option B. kept here so the commander can read the fork.
