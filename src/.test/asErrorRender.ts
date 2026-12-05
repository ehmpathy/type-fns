import { getAllChainNames } from './getAllChainNames';

/**
 * .what = every observable a consumer can read off an error, with the stack left out
 * .why = the mirror is judged against helpful-errors on what a consumer can see; the stack is left
 *        out, since its frames name the file that threw, which moves by design
 */
export const asErrorRender = (input: {
  error: unknown;
}): Record<string, unknown> => {
  // .note = cast: the input is any thrown value; `code` and `metadata` are read as optional, so an absent one renders undefined
  const error = input.error as Error & { code?: unknown; metadata?: unknown };
  const { stack: _stack, ...json } = JSON.parse(JSON.stringify(error));
  return {
    name: error.name,
    message: error.message,
    chain: getAllChainNames({ of: error }),
    code: error.code,
    metadata: error.metadata,
    json,
    // .note = cast: ts types `constructor` as `Function`, which has no symbol index; the brand is a symbol-keyed static
    brand: (error.constructor as unknown as Record<symbol, unknown>)[
      Symbol.for('helpful-errors')
    ],
  };
};
