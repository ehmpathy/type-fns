import { getError, given, then, when } from 'test-fns';

import { asErrorRender } from '@/src/.test/asErrorRender';
import type * as AsFrozenDeep from '@/src/companions/asFrozenDeep';
import type * as WithAssure from '@/src/wrappers/withAssure';

// .note = the snapshot below records how helpful-errors@1.7.5 renders each error type-fns throws;
//         it clamps that the internal mirror renders each one byte for byte the same

/**
 * .what = the render of each error type-fns throws, from a fresh load of its modules
 * .why = `ERROR_EXPAND` is read once at module load, so each render mode needs its own load
 */
const getAllTypeFnsErrorRenders = async (): Promise<
  Record<string, Record<string, unknown>>
> => {
  // load each module fresh, so it reads ERROR_EXPAND as set now
  // .note = deliberate mutation: jest.isolateModules returns void, so the loaded modules leave its callback by assignment
  const modules: {
    withAssure?: typeof WithAssure;
    asFrozenDeep?: typeof AsFrozenDeep;
  } = {};
  jest.isolateModules(() => {
    // .note = a require, since jest's isolated registry is reachable only through it
    modules.withAssure = require('@/src/wrappers/withAssure');
    modules.asFrozenDeep = require('@/src/companions/asFrozenDeep');
  });
  const { asAssure } = modules.withAssure!;
  const { asFrozenDeep } = modules.asFrozenDeep!;

  // throw each error type-fns can throw
  const isPositive = (input: number): input is number => input > 0;
  const errors: Record<string, Error> = {
    assureRejection: await getError(() =>
      asAssure(isPositive, { name: 'isPositive' })(-1),
    ),
    frozenMutatorRefusal: await getError(() =>
      // @ts-expect-error — the type refuses .set(); the call proves the runtime refuses it too
      asFrozenDeep(new Map<string, number>()).set('sms', 1),
    ),
    frozenTypedArrayRefusal: await getError(() =>
      asFrozenDeep({ page: { bytes: new Uint8Array([7]) } }),
    ),
  };
  return Object.fromEntries(
    Object.entries(errors).map(([key, error]) => [
      key,
      asErrorRender({ error }),
    ]),
  );
};

describe('renderOfTypeFnsErrors', () => {
  // .note = deliberate mutation: each case sets the global ERROR_EXPAND; this restores the prior value after each
  const envBefore = process.env.ERROR_EXPAND;
  afterEach(() => {
    if (envBefore === undefined) delete process.env.ERROR_EXPAND;
    if (envBefore !== undefined) process.env.ERROR_EXPAND = envBefore;
  });

  given('[case1] the default render mode', () => {
    when('[t0] each type-fns error is thrown', () => {
      then('each renders as it did when minted by helpful-errors', async () => {
        delete process.env.ERROR_EXPAND;
        const renders = await getAllTypeFnsErrorRenders();
        expect(renders.assureRejection?.chain).toEqual([
          'AssureIsOfTypeRejectionError',
          'HelpfulError',
        ]);
        expect(renders.frozenMutatorRefusal?.chain).toEqual([
          'ConstraintError',
          'BadRequestError',
          'HelpfulError',
        ]);
        expect(renders.frozenMutatorRefusal?.brand).toEqual('1.7.5');
        expect(renders).toMatchSnapshot();
      });
    });
  });

  given('[case2] the compact render mode, ERROR_EXPAND=false', () => {
    when('[t0] each type-fns error is thrown', () => {
      then('each renders its metadata as compact json', async () => {
        process.env.ERROR_EXPAND = 'false';
        const renders = await getAllTypeFnsErrorRenders();
        expect(renders.assureRejection?.message).toContain('{"check":');
        expect(renders).toMatchSnapshot();
      });
    });
  });
});
