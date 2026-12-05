# F11 — `asAssure` keeps its raw `input` in the rejection metadata

## .the fork
peer review r11 blocker.3: `asAssure` puts the raw `input` into the rejection's metadata. a circular or BigInt input can make the error constructor throw a `TypeError` in place of the rejection, and a raw value reaches a log.
- **A** — keep it: the metadata shape is the public contract of `AssureIsOfTypeRejectionError`, and this pr changes the dependency edge, not the contract
- **B** — swap it for a safe summary in this pr

## .taken
A. the point is real and it is older than this branch: `git log -S'input' -- src/wrappers/withAssure.ts` first shows it at 009b29e, 2024-05-10, `feat(assure): expose generic withAssure wrapper`. the wish bounds "no change to type-fns' public api", and `[case5]`'s snapshot pins `"input": -1` in the render a consumer sees; B changes that render, and with it every classifier or log reader that keys on it. the mirror does not widen the hazard: it serializes metadata as helpful-errors does, which parity proves.

## .rework
dirty if taken later: a consumer that reads `metadata.input` is a caller, so the swap is its own break, with its own title and its own pr. caught as `.dream/v2026_12_05.fix.asassure-rejection-keeps-raw-input.md`.

## .confidence — 85%

## .verdict
open — for the council: whether the follow-up pr is wanted.
