`provision-github.bad-practice.implicit-package-privacy` sets `"private": true` on a repo with no `private` key, and the provision wish now computes `visibility: pkg.private === false ? 'public' : 'private'` (fail closed).

in ehmpathy/type-fns (useCase `npm-package`, a public package published to npm), the upgrade (pr #53) wrote `"private": true`. two harms ship with it unless caught by hand:

- npm refuses to publish a package with `"private": true`, so the next release's `.publish-npm.yml` fails
- the next `provision.yml` apply on main sets the github repo to private

origin/main declared no `private` key, and its provision mapped `private === true ? 'private' : 'public'`, so an absent key meant public. the upgrade flipped both the default and the rule at once.

outcome: an `npm-package` repo that publishes to npm never gains `"private": true` from an upgrade; its privacy is declared explicitly, and the declared value is the one it had before.

shape of the fix (doer confirms or picks another): for the `npm-package` use case, the fix writes `"private": false` (the package publishes, so it is public by construction), or fails with a ConstraintError that names both values and asks the repo to declare one. the fail-closed default fits services, not published packages.

done when: `declapract upgrade` on a public npm-package repo with no `private` key leaves the package publishable and the repo public.
