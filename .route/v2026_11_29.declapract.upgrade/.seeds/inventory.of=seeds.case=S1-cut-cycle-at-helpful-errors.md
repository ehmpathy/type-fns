# S1 — cut the type-fns#52 cycle at helpful-errors -> type-fns

## .said

> your director, the wish owner, on the type-fns#52 cycle-edge question: option 3. cut the edge at helpful-errors -> type-fns, not at type-fns -> helpful-errors. no consumer breaks, both releases are patches, and an errors lib should not lean on a types lib for four trivial checks. in this tree: move domain-objects to devDependencies (src never imports it), and keep helpful-errors as a runtime dep. I revise the done-when to: the package graph of type-fns, helpful-errors, and domain-objects at their newest releases holds no cycle. the helpful-errors half (inline isPresent.assess, omit, isAFunction, isAPromise, then drop type-fns) goes to its own upgrade tree, which sprouts now. reply with the hour this pr is ready for review.

## .settled

- the cut edge is helpful-errors -> type-fns; type-fns keeps helpful-errors as a runtime dependency
- this tree moves domain-objects to devDependencies; no error class changes; patch release
- done-when: no cycle in the package graph of type-fns, helpful-errors, and domain-objects at their newest releases
- the helpful-errors half lives in its own tree

## .landed

| where | what |
|---|---|
| package.json | domain-objects in devDependencies; helpful-errors 1.7.5 in dependencies |
| pnpm-lock.yaml | importer `.` re-synced |
