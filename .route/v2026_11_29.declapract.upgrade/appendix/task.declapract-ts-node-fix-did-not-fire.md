`typescript-any/bad-practices/ts-node-beside-esbuild-register` did not fire in ehmpathy/type-fns (upgrade 0.47.64 → 0.51.1, pr #53), though every condition it names for removal was met:

- package.json had `ts-node` 10.9.2 and `esbuild-register` 3.6.0 in devDependencies
- no package.json command calls ts-node
- every root `jest.*.ts` config (jest.config.ts, jest.unit/integration/acceptance.config.ts) carries `@jest-config-loader esbuild-register`, on origin/main and after the upgrade
- no repo code file imports or requires ts-node (grep of src, provision, root configs, .agent: 0)

meanwhile the same upgrade removed `ts-node` from `.depcheckrc.yml` ignores (`lint.bad-practice.depcheck-denylisted-ignores`), so `test:lint:deps` failed with `Unused devDependencies: ts-node` until the package was removed by hand. the two practices disagree: one assumes ts-node is gone, the other kept it.

probable cause (unconfirmed): `isPackageImportedInRepo` walks `dirs: ['.']` with `WALK_SKIP_DIRS = ['node_modules', 'dist', 'build', '.git', 'coverage']`. it does not skip `.agent/` (rhachet roles, host-local actor clones), `.temp/`, or `.claude/`, which the tests-node jest configs in the same release exclude for the same reason. a code file there that imports ts-node would keep it. not reproduced: ts-node is already removed in type-fns.

outcome: one apply leaves no package that a later practice then reports unused.

shape of the fix (doer confirms or picks another): skip `.agent/` (but `.agent/repo=.this/`), `.temp/`, and `.claude/` in the import scan, as the jest configs do; add a clamp with ts-node imported only under `.agent/.actors/`.

done when: an upgrade from a tree like type-fns' origin/main leaves `test:lint:deps` green with no hand edit.
