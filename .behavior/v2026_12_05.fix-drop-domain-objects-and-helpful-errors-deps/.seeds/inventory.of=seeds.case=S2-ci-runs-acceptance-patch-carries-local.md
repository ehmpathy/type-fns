# S2 — ci runs acceptance with its own keys; an org-key patch carries the local run

## .said
option 2: commit grant is on (director). commit, push, open the pr, and let ci run acceptance with its own keys; no keyrack set. if acceptance also must pass locally, carry the org-key patch that app-marketplace-web and declastruct-aws used (patches/rhachet@<ver>.patch: @all.test.OPENROUTER_API_KEY satisfies the demand until ehmpathy/rhachet#913). F6 major via fix(deps)!: stands, since your read found callers that branch on instanceof; name them in the pr. F7, F8, F9: fine. drive on to 5.3 and the pr.

## .settled
- the director grants commit + push + pr for this branch; ci runs acceptance with its own keys
- no key is set in the keyrack
- a local acceptance run, where needed, rides on a `patches/rhachet@<ver>.patch` copied from the org precedent, until ehmpathy/rhachet#913 lands
- F6 is ruled: `fix(deps)!:`, a major, each `instanceof` caller named in the pr
- F7, F8, F9 are ruled as taken
- the route drives on to 5.3, then the pr

## .landed
| artifact | where |
|---|---|
| F6–F9 verdicts | `.fulcrums/inventory.of=fulcrums._.md` |
| the patch | `patches/rhachet@<ver>.patch` |
| the pr | github, branch `beav/fix-drop-domain-objects-and-helpful-errors-deps` |
