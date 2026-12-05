# F6 — the break rides as `fix(deps)!:` plus a `BREAKING CHANGE:` footer

## .the fork
F5 grades the change a break, yet the wish fixes the title prefix at `fix(deps):`.
- **A** — `fix(deps)!: …`, with a `BREAKING CHANGE:` footer (the conventional-commits token) that names each caller; the `!` reads as a major
- **B** — `feat(deps)!: …`; drops the prefix the wish named
- **C** — `fix(deps): …` with only a footer; the title hides the break from a reader who scans titles

## .taken
A. it keeps the wish's prefix and marks the break where a title scan sees it; the footer carries the caller list.

## .rework
clean: a title edit before merge.

## .confidence — 80%, why not higher
- a major moves type-fns 1.x → 2.0.0. every org consumer pins type-fns exactly, so none takes 2.0.0 by surprise; the cost is a deliberate bump per repo
- the director may prefer a minor with the break named only in the body; the instruction to mark the title reads as A

## .verdict
ruled — confirmed by the director, 2026-12-05.
