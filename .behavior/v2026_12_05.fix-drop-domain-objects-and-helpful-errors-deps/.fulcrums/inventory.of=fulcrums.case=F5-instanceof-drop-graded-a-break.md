# F5 — `instanceof` against helpful-errors' own classes stops to be true for type-fns errors; graded a break

## .the fork
after the inline, `err instanceof (helpful-errors).HelpfulError`, `.BadRequestError`, and `.ConstraintError` return false for errors type-fns throws, in every consumer — the ones where they return true today among them.
- **A** — grade it `fix(deps):`; name the delta in the pr body
- **B** — grade it a break; name each caller in the pr

## .the test that settles it
does any caller in a repo that shares type-fns' helpful-errors copy branch on `instanceof HelpfulError` for a type-fns error? yes → the change is observable → B. none → A, with the read in the pr body.

## .the read — 2026-12-05
- `rhx git.repo.get lines --repos "ehmpathy/*" --words "instanceof HelpfulError"`: 61 hits in 8 repos. three sit in repos that share type-fns' copy: rhachet, rhachet-roles-bhrain, sdk-aws-lambda
- this repo's own lockfile resolves every type-fns 1.20.2–1.21.4 to the root's helpful-errors 1.7.5, though 1.7.3 sits in the tree too: the share happens in practice
- **rhachet — confirmed observable.** `src/contract/cli/asCliErrorClassified.ts:23`:
  - `if (input.error instanceof HelpfulError) return input.error;` — else it wraps the error in a `MalfunctionError` with an "UNCLASSIFIED" hint
  - `getOneKeyrackAwsParamReadyContext.ts:41`, `vaultAdapterAwsParams.ts:158,271`, and `asKeyrackAwsParamName.ts:40` each call `.assure` on a user's `--exid` or meta; a malformed value throws `AssureIsOfTypeRejectionError`, which reaches the classifier
  - so a malformed `--exid` renders differently after the change: the class, the hint, and the frame change
- rhachet-roles-bhrain `getOneReviewRunSettled.ts:17` and sdk-aws-lambda `throwIfCredentialsError.ts:60`: reach not yet traced; the pr names them once traced

## .the dedupe set is wider than the vision said
every type-fns release before 1.22.0 declared `helpful-errors: ^1.7.3`, a range. pnpm reuses a consumer's own copy where it satisfies that range, so the shared set is not just the 8 repos at exactly 1.7.5: a consumer at 1.7.3 can share too. the pr's caller list therefore walks every org repo that depends on type-fns and classifies by `instanceof HelpfulError`, and marks each as confirmed or unconfirmed shared.

## .the type-grain delta — same cause, found by peer review r10
the mirror is no subclass of helpful-errors' own class, so a second delta rides with `instanceof`: at compile time, a type-fns error does not assign to a parameter typed `HelpfulError` from helpful-errors. both `.d.ts` files carry `private readonly original`, and typescript matches a private member by the class that owns it, so the mirror-to-upstream direction cannot fit by any shape of the copy. a consumer that types a logger or classifier with helpful-errors' class sees `TS2322` on a type-fns error.
- it is part of this fork's break, not a new fork: same cause, same title (`!`), same release
- clamped by `// @ts-expect-error` in `src/errors/HelpfulError.test.ts` `[case2][t0]`: the typecheck goes red the day the mirror becomes assignable
- named in the pr body

## .taken
B, settled by the read above — no longer a best guess.

## .rework
clean: a `!` in the title, a `BREAKING CHANGE:` footer.

## .confirmed
the director confirmed 2026-12-05: the tests change with the break, shipped as a major. the wish forbids a runtime import of helpful-errors, so `instanceof` against its classes cannot stay true; the test change follows from the wish. the replaced assertions (a stricter sign set) and the pins `[case5]` and `[case7]` stand.

## .verdict
B — a break. the director set the test; the read met it at rhachet's cli classifier. ruled 2026-12-05.
