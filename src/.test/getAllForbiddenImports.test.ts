import { given, then, when } from 'test-fns';

import { getAllForbiddenImports } from './getAllForbiddenImports';

/**
 * .what = each way a source can name a forbidden package, and each way it can mention one without an import
 * .why = the source guard and the dist guard both rest on this regex; a miss lets a cycle ship, a false hit
 *        fails the build on a comment
 */
const TEST_CASES: {
  description: string;
  given: { source: string };
  expect: { imports: string[] };
}[] = [
  {
    description: 'a value import',
    given: { source: "import { HelpfulError } from 'helpful-errors';" },
    expect: { imports: ['helpful-errors'] },
  },
  {
    description: 'a type import',
    given: { source: "import type { Ref } from 'domain-objects';" },
    expect: { imports: ['domain-objects'] },
  },
  {
    description: 'a subpath import',
    given: { source: "import { x } from 'helpful-errors/dist/markers';" },
    expect: { imports: ['helpful-errors'] },
  },
  {
    description: 'a bare side-effect import',
    given: { source: "import 'helpful-errors';" },
    expect: { imports: ['helpful-errors'] },
  },
  {
    description: 'a bare side-effect import of a subpath',
    given: { source: 'import "domain-objects/dist/register";' },
    expect: { imports: ['domain-objects'] },
  },
  {
    description: 'a require, as tsc emits into dist/*.js',
    given: { source: 'const helpful_errors_1 = require("helpful-errors");' },
    expect: { imports: ['helpful-errors'] },
  },
  {
    description: 'an inline import() type, as tsc can emit into dist/*.d.ts',
    given: {
      source: 'export declare const x: import("domain-objects").Ref<any>;',
    },
    expect: { imports: ['domain-objects'] },
  },
  {
    description: 'both packages in one file',
    given: {
      source:
        "import { a } from 'helpful-errors';\nimport { b } from 'domain-objects';",
    },
    expect: { imports: ['helpful-errors', 'domain-objects'] },
  },
  {
    description: 'a mention in a comment, no import',
    given: { source: "// type-fns' internal mirror of helpful-errors@1.7.5" },
    expect: { imports: [] },
  },
  {
    description: "the brand key, Symbol.for('helpful-errors'), no import",
    given: { source: "const MARK = Symbol.for('helpful-errors');" },
    expect: { imports: [] },
  },
  {
    description: 'a package whose name only starts with a forbidden one',
    given: { source: "import { x } from 'helpful-errors-extra';" },
    expect: { imports: [] },
  },
  {
    description: 'a relative import of the mirror',
    given: { source: "import { HelpfulError } from './HelpfulError';" },
    expect: { imports: [] },
  },
];

describe('getAllForbiddenImports', () => {
  given('[case1] a source text', () => {
    TEST_CASES.forEach((thisCase) =>
      when(`[t0] it contains ${thisCase.description}`, () => {
        then(`it names ${JSON.stringify(thisCase.expect.imports)}`, () => {
          expect(getAllForbiddenImports(thisCase.given)).toEqual(
            thisCase.expect.imports,
          );
        });
      }),
    );
  });
});
