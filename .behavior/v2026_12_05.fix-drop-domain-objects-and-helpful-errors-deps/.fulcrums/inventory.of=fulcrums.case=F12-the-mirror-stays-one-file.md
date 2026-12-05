# F12 — the mirror stays one file

## .the fork
peer review r11 blocker.3: `src/errors/HelpfulError.ts` is about 350 lines, with one class and seven operations (`withHelpfulError`, `asMessagePrefix`, `asMetadataRender`, `asErrorMessage`, `asMetadataRedacted`, `asErrorJson`, `asHelpfulErrorStatics`). the repo's one-operation-per-file rule, and `filename === opname`, say each belongs in its own file.
- **A** — keep the mirror as one file, a copy of helpful-errors' own single file
- **B** — split each transformer into `src/errors/<opname>.ts`, and keep the class and its types in `HelpfulError.ts`

## .taken
A. the mirror is a copy, and its worth is that it reads against upstream one to one: a parity test names a member, the reader opens one file on each side, and the diff is line for line. B puts the render rules in seven places, so a re-copy after a helpful-errors bump is seven diffs, not one. the transformers are module-private by design: no code outside the mirror may call them, and a file per operation makes each a module a consumer can deep-import, since the package has no `exports` map.
- cycle risk is small, and not the argument: a transformer that needs the class as a type takes `import type`, which `dpdm --transform` drops

## .rework
clean: a move of each transformer to its own file. mechanical, and the parity cases plus the render snapshots clamp it.

## .confidence — 65%
the rule is the repo's, and the split is cheap. the cost is the one-to-one read of a copy and the deep-import surface; unconfirmed which the commander weighs higher.

## .verdict
open — for the council.
