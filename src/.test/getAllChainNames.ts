/**
 * .what = the class names up an error's prototype chain, the leaf first, `Error` excluded
 * .why = a name-based classifier reads this chain when `instanceof` fails across copies, so tests
 *        assert it as a consumer would read it
 */
export const getAllChainNames = (input: { of: object }): string[] => {
  const proto = Object.getPrototypeOf(input.of);
  if (!proto || proto === Error.prototype) return [];
  return [proto.constructor.name, ...getAllChainNames({ of: proto })];
};
