# F3 — the inline stamps the `Symbol.for('helpful-errors')` brand

## .the fork
- **A** — stamp `Symbol.for('helpful-errors')` on the inlined base class, value `'1.7.5'`, the version whose shape it mirrors. helpful-errors' `isHelpfulError(err)` then returns true for type-fns errors
- **B** — no brand. `isHelpfulError(err)` returns false

## .taken
A. two ehmpathy briefs (`rule.require.assure-via-type-checks`, rhachet-roles-ehmpathy) describe `AssureIsOfTypeRejectionError` as "a `HelpfulError`". the brand is helpful-errors' own cross-copy definition of that claim (`markers.js`: "enables cross-copy detection even when instanceof fails across duplicate installs"), so A keeps the claim true.

## .rework
clean. one `Object.defineProperty` call.

## .confidence — 70%, why low
- the brand's value reads as "minted by helpful-errors version X". a copy that is not helpful-errors could be read as a false stamp
- the read: zero `isHelpfulError(` callers in org `src/**/*.ts` (`rhx git.repo.get lines --repos 'ehmpathy/*' --words 'isHelpfulError(' --paths 'src/**/*.ts'`, 2026-12-05). so either choice breaks no known caller

## .verdict
ruled — confirmed by the director at the vision gate.
