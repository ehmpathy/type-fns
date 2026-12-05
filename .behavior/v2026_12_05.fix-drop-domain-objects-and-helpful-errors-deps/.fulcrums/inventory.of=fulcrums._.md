# inventory.of=fulcrums

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F1 | cure by inline, not by a bump to helpful-errors 1.7.7 | clean | ruled — confirmed by the director | 100% |
| F2 | the inline mirrors the full HelpfulError surface, not a minimal Error | clean | best-guess · [answered] by the no-api-change bound | 80% |
| F3 | the inline stamps the `Symbol.for('helpful-errors')` brand | clean | ruled — confirmed by the director | 100% |
| F4 | the inline keeps helpful-errors' class names and chain, `HelpfulError → BadRequestError → ConstraintError` | clean | best-guess · [answered] by the byte-identity and name-classifier contracts | 85% |
| F5 | `instanceof` against helpful-errors' own classes stops to be true for type-fns errors; graded a break | clean | ruled — the director's test, met at rhachet's cli classifier | 100% |
| F6 | the break rides as `break(deps):`, so release is a major | clean | amended by evidence: the director ruled `fix(deps)!:`; the repo's release action reads only the `break` type | 90% |
| F7 | the source-side import guard sits at the integration grain, since it reads files | clean | ruled — confirmed by the director | 100% |
| F8 | the caps in the practice-stamped husky hook stay until the practice fixes them | clean | ruled — confirmed by the director | 100% |
| F9 | the mirror reads `ERROR_EXPAND` at module load, as helpful-errors does | clean | ruled — confirmed by the director | 100% |
| F10 | the ride-along changes (org-key patch, rhachet upgrade, husky re-stamp) stay in this pr | dirty | best-guess · open for the council; the patch half is the director's call (S2) | 70% |
| F11 | `asAssure` keeps its raw `input` in the rejection metadata | dirty | best-guess · open for the council | 85% |
| F12 | the mirror stays one file, a copy of helpful-errors' own | clean | best-guess · open for the council | 65% |
| F13 | the pr-title gate (`review.yml`) admits `break`, to match the release action | clean | best-guess · the edit was refused by the permission classifier; awaits the director | 80% |

entries: `inventory.of=fulcrums.case=F$n-$slug.md`, one per line above.
