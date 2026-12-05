import { given, then, when } from 'test-fns';

import { getAllBareImports } from '@/src/.test/getAllBareImports';
import { getAllFilesUnder } from '@/src/.test/getAllFilesUnder';

import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..');

/**
 * .what = true for a file that ships in the package: under src, neither a test nor a test asset
 * .why = only a shipped file can carry an import into a consumer's tree; tests may import helpful-errors freely
 */
const isRuntimeSource = (input: { path: string }): boolean =>
  /\.ts$/.test(input.path) &&
  !/\.test\.ts$/.test(input.path) &&
  !/(^|\/)\.test\//.test(input.path) &&
  !/(^|\/)__snapshots__\//.test(input.path);

describe('packageDependencies', () => {
  given('[case1] the type-fns source tree', () => {
    when(
      '[t0] every runtime file under src/ is scanned for its imports, type imports included',
      () => {
        then(
          'each imports only its own files, the @/ alias, or a node: builtin',
          () => {
            const paths = getAllFilesUnder({ dir: join(ROOT, 'src') })
              .map((path) => relative(ROOT, path))
              .filter((path) => isRuntimeSource({ path }));

            // the scan saw the package's entry and the mirror, so an empty offender list is a real verdict
            expect(paths).toContain('src/index.ts');
            expect(paths).toContain('src/errors/HelpfulError.ts');
            expect(paths).toContain('src/wrappers/withAssure.ts');
            expect(paths).toContain('src/companions/asFrozenDeep.ts');
            expect(paths).toContain('src/checks/isPresent.ts');

            const offenders = paths
              .map((path) => ({
                path,
                imports: getAllBareImports({
                  source: readFileSync(join(ROOT, path), 'utf8'),
                  alias: 'allow',
                }),
                fix: 'import from a file in src/ instead; type-fns is a leaf, so a shipped file names no package',
              }))
              .filter((file) => file.imports.length > 0);
            expect(offenders).toEqual([]);
          },
        );
      },
    );
  });

  given('[case2] the type-fns package.json', () => {
    // read and parsed once; each then asserts a field of the same manifest
    const manifest = JSON.parse(
      readFileSync(join(ROOT, 'package.json'), 'utf8'),
    );

    when('[t0] its dependencies are read', () => {
      then(
        'they are empty, so they name neither helpful-errors nor domain-objects',
        () => {
          // type-fns is a leaf: any runtime dependency is a fault, a forbidden one closes a cycle
          expect({
            dependencies: manifest.dependencies ?? {},
            fix: 'move each into devDependencies; type-fns is a leaf',
          }).toEqual({
            dependencies: {},
            fix: 'move each into devDependencies; type-fns is a leaf',
          });
        },
      );

      then(
        'no field a consumer installs from names any package, peer and optional ones included',
        () => {
          // a peer or optional entry closes a cycle in a consumer tree as surely as a dependency does
          const fieldsInstalled = [
            'dependencies',
            'peerDependencies',
            'optionalDependencies',
            'bundledDependencies',
          ];
          const fieldsFilled = fieldsInstalled.flatMap((field) => {
            const entry = manifest[field] ?? {};
            const names = Array.isArray(entry) ? entry : Object.keys(entry);
            return names.length > 0 ? [{ field, names }] : [];
          });
          expect({
            fieldsFilled,
            fix: 'move each into devDependencies; type-fns is a leaf',
          }).toEqual({
            fieldsFilled: [],
            fix: 'move each into devDependencies; type-fns is a leaf',
          });
        },
      );
    });
  });
});
