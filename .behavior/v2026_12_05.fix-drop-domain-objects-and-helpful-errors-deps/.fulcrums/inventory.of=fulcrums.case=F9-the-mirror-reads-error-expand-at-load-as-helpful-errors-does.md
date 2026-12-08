# F9 — the mirror reads `ERROR_EXPAND` at module load, as helpful-errors does

## .the fork
peer reviews r4 nitpick.1 and r5 nitpick.2: the render mode comes from `process.env` at import, not from an injected input.
- **A** — keep the module-load read; name the dependency on the global env in its `.why`
- **B** — thread the mode through the constructor or a context input

## .taken
A. the mirror's contract is byte-identical render with helpful-errors@1.7.5, which reads `ERROR_EXPAND` once at module load. B either changes when the mode is read (a consumer that sets the env after import would see a render helpful-errors never produced) or adds a member to the constructor surface, which the no-api-change bound forbids, since `AssureIsOfTypeRejectionError` inherits it. the `.why` on `SHOULD_EXPAND_ERROR` now names the dependency and the reason it stays.

## .rework
clean: one module-private constant; if helpful-errors ever injects its mode, the mirror follows in one edit.

## .confidence — 90%
both reviewers name the parity tradeoff themselves and grade it low severity.

## .verdict
ruled — confirmed by the director, 2026-12-05.
