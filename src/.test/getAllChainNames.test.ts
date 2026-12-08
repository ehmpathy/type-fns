import { getAllChainNames } from './getAllChainNames';

class Base extends Error {}
class Leaf extends Base {}

const TEST_CASES: {
  description: string;
  given: { of: object };
  expect: { names: string[] };
}[] = [
  {
    description: 'a plain Error has no names, since Error is excluded',
    given: { of: new Error('x') },
    expect: { names: [] },
  },
  {
    description: 'one subclass names its own class',
    given: { of: new Base('x') },
    expect: { names: ['Base'] },
  },
  {
    description: 'a deeper subclass names each class, the leaf first',
    given: { of: new Leaf('x') },
    expect: { names: ['Leaf', 'Base'] },
  },
  {
    description: 'a plain object lists Object, the end of its chain',
    given: { of: {} },
    expect: { names: ['Object'] },
  },
  {
    description: 'an object with no prototype has no names',
    given: { of: Object.create(null) },
    expect: { names: [] },
  },
];

describe('getAllChainNames', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(getAllChainNames(thisCase.given)).toEqual(thisCase.expect.names);
    }),
  );
});
