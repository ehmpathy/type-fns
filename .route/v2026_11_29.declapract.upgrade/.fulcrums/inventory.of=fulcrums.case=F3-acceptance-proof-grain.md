# F3 — acceptance proven in ci, not by a local run

## .fork
- halt `--as blocked` until a human fills `OPENROUTER_API_KEY` and `FIREWORKS_API_KEY` for `ehmpath/test`, then run acceptance locally
- accept ci's acceptance run on the pushed commit as the proof for that grain, and flag the local refusal

## .taken
the ci run. `suite / test-shards-acceptance (dynamic, 1, 1)` and `suite / test-acceptance-locally` passed on pr #53's head, which is this tree. ci runs the suite in-process (`LOCALLY=true THOROUGH=true npm run test:acceptance`), the same grain the local command runs. the local refusal comes from keyrack, before any test loads; type-fns tests call no brain, so the two keys gate no test.

## .rework
clean: a human fills the two keys, then `rhx git.repo.test --what acceptance --against local --env test --mode apply`. no code changes either way.

## .confidence
80%. the guide asks for the local command and calls an absent credential a blocker; the test did run, on the same commit, so the verification is real, but the grain was not run where the guide names.

## .where
stone 3.1, review has-all-tests-passed-dynamic

## .verdict
ruled (S2): acceptance green in ci on pr #53 suffices, as taken.
