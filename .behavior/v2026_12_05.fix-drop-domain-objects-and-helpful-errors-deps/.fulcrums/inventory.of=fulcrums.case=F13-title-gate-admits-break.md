# F13 — the pr-title gate admits `break`

## .the fork
the release action reads `break(scope):` for a major (F6), yet `.github/workflows/review.yml` lists `types: fix, feat, chore`, so the `pullreq-title` check fails on the one title that makes a major. which side moves?
- **A** — add `break` to the `types` list in `review.yml`, in this pr
- **B** — return the title to `fix(deps)!:`; the check passes, the release computes a patch
- **C** — leave the title; a human changes the gate, or merges past the red check

## .taken
A. the gate and the release action must name the same types; commitlint already does. one added line, no other effect on the gate.

the edit to `review.yml` was refused twice by the session's permission classifier, as a change to a CI gate. it is not applied. the title stays `break(deps):`, and `pullreq-title` stays red until the director allows the edit or picks B or C.

## .rework
clean: one line in `review.yml`, or a title edit.

## .confidence — 80%
A follows from the release action and commitlint, both read at source. the open part is whether the director wants a CI-gate edit in this pr.

## .verdict
open — awaits the director; reported.
