`jest.acceptance.prepare.ts` (practice tests-node) calls `useKeyrack({ env: access, mode: 'strict' })`. `useKeyrack` already picks `strict` only when `declapract.use.yml` declares aws auth, else `lenient`; `jest.integration.prepare.ts` takes that default (`useKeyrack({ env: 'test' })`). the explicit `strict` in the acceptance prepare overrides it.

effect, seen in ehmpathy/type-fns (pr #53): a repo with no aws and no brain calls refuses to run acceptance locally until every key the extended role keyracks declare is filled — `OPENROUTER_API_KEY` and `FIREWORKS_API_KEY` from the bhrain driver / reviewer and mechanic review lanes. integration on the same host runs green. ci is unaffected (`useKeyrack` returns when `CI` is set).

outcome: local acceptance in a repo that declares no aws auth demands only the keys its own tests use, same as integration.

shape of the fix (doer confirms or picks another): drop `mode: 'strict'` from the acceptance prepare, so `useKeyrack` decides, as in the integration prepare.

done when: `rhx git.repo.test --what acceptance --against local --env test --mode apply` runs in type-fns with no role review keys filled.
