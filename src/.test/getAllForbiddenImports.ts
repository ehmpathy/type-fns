/**
 * .what = the packages type-fns must never import at runtime
 * .why = each depends on type-fns, so an import from type-fns would close a package cycle
 */
const PACKAGES_FORBIDDEN = ['helpful-errors', 'domain-objects'];

/**
 * .what = the forbidden packages a source file imports, by value, by type, or for side effect, via `from`,
 *         a bare `import '…'`, `require`, or `import()`
 * .why = the source guard and the dist guard each name the offender and the import that closes the cycle
 * .note = matches module specifiers only; a mention in a comment or a `Symbol.for` key is no import
 */
export const getAllForbiddenImports = (input: { source: string }): string[] =>
  PACKAGES_FORBIDDEN.filter((name) =>
    new RegExp(
      `(from\\s+|import\\s+|require\\(\\s*|import\\(\\s*)['"]${name}(/[^'"]*)?['"]`,
    ).test(input.source),
  );
