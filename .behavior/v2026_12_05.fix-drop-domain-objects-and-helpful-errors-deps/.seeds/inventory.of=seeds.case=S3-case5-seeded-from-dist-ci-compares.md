# S3 — the `[case5]` entry is seeded from the real dist render; ci's `--ci` run compares it

## .said
option 3, OK from me: write the [case5] entry from the real built-package output you can read (dist render of the error), commit it, and let the --ci run compare it; a wrong entry goes red, so ci still proves it. keep the dist guard. then the root question: does type-fns acceptance call fireworks at all? if not, the strict demand for FIREWORKS_API_KEY comes from a key list that over-declares (keyrack.yml or a role keyrack): name the file and line, and say who owns it; that over-declaration, not the absent key, walls every future snapshot here. reply on #58 with the green sha.

## .settled
- the `[case5]` snapshot entry is written from the built package's own render and committed; ci's `--ci` comparison is the proof
- the dist guard `[case6]` stays
- the root cause to name is the key list that over-declares `FIREWORKS_API_KEY`, with file, line, and owner, not the absent key
- the green sha is posted on pr #58

## .landed
| artifact | where |
|---|---|
| the entry | `src/__snapshots__/index.acceptance.test.ts.snap` |
| the root cause | pr #58 comment, and the route's 5.1 blocker |
