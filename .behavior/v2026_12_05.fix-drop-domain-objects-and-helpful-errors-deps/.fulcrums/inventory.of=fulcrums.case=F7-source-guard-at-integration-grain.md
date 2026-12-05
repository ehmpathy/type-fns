# F7 — the source-side import guard sits at the integration grain

## .the fork
the vision named it a unit scan of `src/` imports.
- **A** — `src/packageDependencies.integration.test.ts`: it reads files under `src/` and `package.json`
- **B** — a `.test.ts` unit file, as the vision said

## .taken
A. the scan reads the filesystem, and `rule.forbid.unit.remote-boundaries` puts any fs read at the integration grain. the guard's behavior is unchanged; only its suite moves.

## .rework
clean: a file rename.

## .confidence — 90%
the vision's word was "unit"; the rule is explicit, so the departure is low-risk.

## .verdict
ruled — confirmed by the director, 2026-12-05.
