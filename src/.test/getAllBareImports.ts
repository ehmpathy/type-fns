/**
 * .what = the module specifiers a source file imports from outside the package: neither relative, nor the `@/` alias, nor a `node:` builtin
 * .why = type-fns is a leaf, so a shipped file may import only its own files; any other specifier ships an unlisted
 *        runtime dependency, one that could close a package cycle through whichever package depends on type-fns
 * .note = matches module specifiers only, via `from`, a bare `import '…'`, `require`, or `import()`; a mention in a comment is no import
 */
export const getAllBareImports = (input: { source: string }): string[] =>
  [
    ...input.source.matchAll(
      /(?:from\s+|import\s+|require\(\s*|import\(\s*)['"]([^'"]+)['"]/g,
    ),
  ]
    .flatMap((found) => (found[1] ? [found[1]] : []))
    .filter((specifier) => !/^(\.|@\/|node:)/.test(specifier));
