# F13 — the pr-title gate admits `break`

## .the fork
the release action reads `break(scope):` for a major (F6), yet `.github/workflows/review.yml` lists `types: fix, feat, chore`, so the `pullreq-title` check fails on the one title that makes a major. which side moves?
- **A** — add `break` to the `types` list in `review.yml`, in this pr
- **B** — return the title to `fix(deps)!:`; the check passes, the release computes a patch
- **C** — leave the title; a human changes the gate, or merges past the red check
- **D** — title `fix(deps)!:`, which the gate accepts and which marks the break; `package.json` set to `2.0.0`, which the release action takes as a manual bump

## .taken
D. the director ruled the gate edit out of this pr: the classifier refused it twice, and the director routes it up. B alone would ship the break as a patch.

the release action (`.github/actions/please-release/action.yml`, step "crunch future semver") checks one case before it reads commit types: when `package.json` carries a version above the last `chore(release):` version (`1.22.0`), it releases that version as-is. so `2.0.0` in `package.json` makes the release a major, whatever the title type. the `!` keeps the break visible in the title and the squash commit.

## .rework
clean: a title edit and one line in `package.json`.

## .confidence — 90%
the manual-bump case is read at source. the open part is a release-time effect not seen until merge: the changelog's `breaks` section greps `break(...)`, so this change lists under fixes there, with the `!` in its line.

## .verdict
D — taken under the director's word that the gate edit is routed up and the check must go green.
