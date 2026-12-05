import { given, then, when } from 'test-fns';

import { getAllFilesUnder } from '@/src/.test/getAllFilesUnder';
import { getAllForbiddenImports } from '@/src/.test/getAllForbiddenImports';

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
        then('none imports helpful-errors or domain-objects', () => {
          const paths = getAllFilesUnder({ dir: join(ROOT, 'src') })
            .map((path) => relative(ROOT, path))
            .filter((path) => isRuntimeSource({ path }));

          // the scan saw the package's entry and the mirror, so an empty offender list is a real verdict
          expect(paths).toContain('src/index.ts');
          expect(paths).toContain('src/errors/HelpfulError.ts');

          const offenders = paths
            .map((path) => ({
              path,
              imports: getAllForbiddenImports({
                source: readFileSync(join(ROOT, path), 'utf8'),
              }),
              fix: 'import the error classes from src/errors/ instead; type-fns is a leaf',
            }))
            .filter((file) => file.imports.length > 0);
          expect(offenders).toEqual([]);
        });
      },
    );
  });

  given('[case2] the type-fns package.json', () => {
    when('[t0] its dependencies are read', () => {
      then(
        'they are empty, so they name neither helpful-errors nor domain-objects',
        () => {
          const manifest = JSON.parse(
            readFileSync(join(ROOT, 'package.json'), 'utf8'),
          );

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
        'no field a consumer installs from names either package, peer and optional ones included',
        () => {
          const manifest = JSON.parse(
            readFileSync(join(ROOT, 'package.json'), 'utf8'),
          );

          // a peer or optional entry closes the cycle in a consumer tree as surely as a dependency does
          const fieldsInstalled = [
            'dependencies',
            'peerDependencies',
            'optionalDependencies',
            'bundledDependencies',
          ];
          const namesForbidden = fieldsInstalled.flatMap((field) =>
            ['helpful-errors', 'domain-objects'].flatMap((name) => {
              const entry = manifest[field] ?? {};
              const isNamed = Array.isArray(entry)
                ? entry.includes(name)
                : name in entry;
              return isNamed ? [`${field}.${name}`] : [];
            }),
          );
          expect({
            namesForbidden,
            fix: 'drop it from that field; devDependencies is the only home',
          }).toEqual({
            namesForbidden: [],
            fix: 'drop it from that field; devDependencies is the only home',
          });
        },
      );
    });
  });
});
