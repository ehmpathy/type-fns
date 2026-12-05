import { given, then, when } from 'test-fns';

import { getAllBareImports } from './getAllBareImports';

/**
 * .what = each kind of specifier a shipped file may or may not import
 * .why = the leaf guard rests on this allow-list; a miss ships an unlisted runtime dependency, a false hit fails the build
 */
const TEST_CASES: {
  description: string;
  given: { source: string; alias?: 'allow' | 'forbid' };
  expect: { imports: string[] };
}[] = [
  {
    description: 'the @/ alias, in a built file, where it is unresolvable',
    given: { source: "import { asX } from '@/src/asX';", alias: 'forbid' },
    expect: { imports: ['@/src/asX'] },
  },
  {
    description: 'a relative import',
    given: { source: "import { HelpfulError } from './HelpfulError';" },
    expect: { imports: [] },
  },
  {
    description: 'a parent-relative import',
    given: { source: "import { asX } from '../asX';" },
    expect: { imports: [] },
  },
  {
    description: 'the @/ alias of the package itself',
    given: { source: "import { asX } from '@/src/asX';" },
    expect: { imports: [] },
  },
  {
    description: 'a node: builtin',
    given: { source: "import { readFileSync } from 'node:fs';" },
    expect: { imports: [] },
  },
  {
    description: 'a package, by value',
    given: { source: "import { ConstraintError } from 'helpful-errors';" },
    expect: { imports: ['helpful-errors'] },
  },
  {
    description: 'a devDependency that is not one of the two named packages',
    given: { source: "import { given } from 'test-fns';" },
    expect: { imports: ['test-fns'] },
  },
  {
    description: 'a scoped package',
    given: { source: "import type { X } from '@scope/pkg/dist/x';" },
    expect: { imports: ['@scope/pkg/dist/x'] },
  },
  {
    description: 'a builtin without the node: prefix',
    given: { source: "import { readFileSync } from 'fs';" },
    expect: { imports: ['fs'] },
  },
  {
    description: 'a bare side-effect import',
    given: { source: "import 'rhachet';" },
    expect: { imports: ['rhachet'] },
  },
  {
    description: 'a require, as tsc emits into dist/*.js',
    given: { source: 'const x = require("declastruct");' },
    expect: { imports: ['declastruct'] },
  },
  {
    description: 'an inline import() type',
    given: { source: 'export declare const x: import("domain-objects").Ref<any>;' },
    expect: { imports: ['domain-objects'] },
  },
  {
    description: 'two imports, one own and one foreign',
    given: {
      source: "import { a } from './a';\nimport { b } from 'domain-objects';",
    },
    expect: { imports: ['domain-objects'] },
  },
  {
    description: 'a mention in a comment, no import',
    given: { source: "// a mirror of helpful-errors@1.7.5, copied by hand" },
    expect: { imports: [] },
  },
  {
    description: "the brand key, Symbol.for('helpful-errors'), no import",
    given: { source: "const MARK = Symbol.for('helpful-errors');" },
    expect: { imports: [] },
  },
];

describe('getAllBareImports', () => {
  given('[case1] a source text', () => {
    TEST_CASES.forEach((thisCase) =>
      when(`[t0] it contains ${thisCase.description}`, () => {
        then(`it names ${JSON.stringify(thisCase.expect.imports)}`, () => {
          expect(
            getAllBareImports({ alias: 'allow', ...thisCase.given }),
          ).toEqual(
            thisCase.expect.imports,
          );
        });
      }),
    );
  });
});
