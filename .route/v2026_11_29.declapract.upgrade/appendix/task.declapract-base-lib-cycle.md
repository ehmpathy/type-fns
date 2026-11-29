the domain and errors practices force a package cycle across the three base libs. each declares, as `FileCheckType.CONTAINS` on package.json `dependencies`:

- `practices/domain/best-practice/package.json`: domain-objects >=0.34.0, type-fns >=1.21.4
- `practices/errors/best-practice/package.json`: helpful-errors >=1.7.5

applied to the base libs themselves, these close a cycle:

- in type-fns: requires domain-objects at runtime, and domain-objects depends on type-fns
- in helpful-errors: requires type-fns at runtime, and type-fns depends on helpful-errors

ehmpathy/type-fns#52 cuts it: type-fns moves domain-objects to devDependencies (src never imports it); helpful-errors inlines its 4 type-fns checks and drops type-fns. the next `declapract upgrade` in either repo re-adds the dependency and restores the cycle. a repo cannot opt out of one practice in declapract.use.yml.

outcome: the domain and errors practices never require a runtime dependency that closes a cycle among type-fns, helpful-errors, and domain-objects.

shape of the fix (doer confirms or picks another): the template already skips the self-dependency (the `omit self-dependency type-fns` warn in type-fns). extend that carve-out by projectName:

- type-fns: require domain-objects in no section but devDependencies; helpful-errors stays a runtime dependency
- helpful-errors: require neither type-fns nor domain-objects in `dependencies`
- domain-objects: unchanged

done when: `declapract upgrade` in type-fns and in helpful-errors leaves `dependencies` free of the cycle edges above.
