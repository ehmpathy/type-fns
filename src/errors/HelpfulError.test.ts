import * as upstream from 'helpful-errors';
import { getError, given, then, when } from 'test-fns';

import { asErrorRender } from '@/src/.test/asErrorRender';
import { asAssure } from '@/src/wrappers/withAssure';

import { ConstraintError } from './ConstraintError';
import { HelpfulError } from './HelpfulError';

/**
 * .what = an error's consumer-visible render, plus the message of its cause
 * .why = `wrap` and `redact` carry a cause; parity must cover it
 */
const asErrorRenderWithCause = (input: {
  error: unknown;
}): Record<string, unknown> => ({
  ...asErrorRender({ error: input.error }),
  cause: ((input.error as Error).cause as Error | undefined)?.message,
});

/**
 * .what = the same act, run against the mirror and against helpful-errors@1.7.5
 * .why = the mirror keeps every member `AssureIsOfTypeRejectionError` inherits as public surface (F2);
 *        each must behave as helpful-errors' own does
 */
const PARITY_CASES: {
  description: string;
  act: (classes: {
    HelpfulError: typeof upstream.HelpfulError;
    ConstraintError: typeof upstream.ConstraintError;
  }) => Promise<unknown>;
}[] = [
  {
    description: 'static throw, on a subclass',
    act: async ({ ConstraintError }) =>
      getError(() => ConstraintError.throw('no swell', { spot: 'pipeline' })),
  },
  {
    description: 'static wrap, around a sync throw',
    act: async ({ ConstraintError }) =>
      getError(() =>
        ConstraintError.wrap(
          () => {
            throw new Error('board snapped');
          },
          { message: 'could not surf', metadata: { spot: 'pipeline' } },
        )(),
      ),
  },
  {
    description: 'static wrap, around an async rejection',
    act: async ({ HelpfulError }) =>
      getError(
        HelpfulError.wrap(
          async () => {
            throw new Error('tide out');
          },
          { message: 'could not paddle', metadata: { spot: 'trestles' } },
        )(),
      ),
  },
  {
    description: 'redact the metadata, keep the cause',
    act: async ({ ConstraintError }) =>
      new ConstraintError('payment failed', {
        card: '1234',
        cause: new Error('declined'),
      }).redact(['metadata']),
  },
  {
    description: 'redact the cause, keep the metadata',
    act: async ({ ConstraintError }) =>
      new ConstraintError('payment failed', {
        card: '1234',
        cause: new Error('declined'),
      }).redact(['cause']),
  },
  {
    description: 'an instance code with a slug, which toJSON includes',
    act: async ({ ConstraintError }) =>
      new ConstraintError('rate limited', {
        code: { slug: 'RATE_LIMITED' },
      }),
  },
  {
    description: 'an instance code of null, which opts out of the class code',
    act: async ({ ConstraintError }) =>
      new ConstraintError('no code', { code: null as never }),
  },
  {
    description: 'the base class, no metadata',
    act: async ({ HelpfulError }) => new HelpfulError('bare'),
  },
];

describe('HelpfulError, the mirror', () => {
  given('[case1] the members the mirror keeps from helpful-errors', () => {
    PARITY_CASES.forEach((thisCase) =>
      when(`[t0] ${thisCase.description}`, () => {
        then('the mirror renders it as helpful-errors does', async () => {
          const mirrored = await thisCase.act({
            HelpfulError:
              HelpfulError as unknown as typeof upstream.HelpfulError,
            ConstraintError:
              ConstraintError as unknown as typeof upstream.ConstraintError,
          });
          const original = await thisCase.act({
            HelpfulError: upstream.HelpfulError,
            ConstraintError: upstream.ConstraintError,
          });
          expect(asErrorRenderWithCause({ error: mirrored })).toEqual(
            asErrorRenderWithCause({ error: original }),
          );

          // the render itself, so a reviewer sees what parity covers, and a shift in both shows in the diff
          expect(asErrorRenderWithCause({ error: mirrored })).toMatchSnapshot();
        });
      }),
    );
  });

  given('[case2] an error the mirror mints', () => {
    when('[t0] helpful-errors checks it', () => {
      then('isHelpfulError is true, via the brand', () => {
        expect(upstream.isHelpfulError(new ConstraintError('x'))).toEqual(true);
      });

      then('a version gate at 1.7.5 passes, and one above it fails', () => {
        const error = new ConstraintError('x');
        expect(
          upstream.isHelpfulError(error, { version: { min: '1.7.5' } }),
        ).toEqual(true);
        expect(
          upstream.isHelpfulError(error, { version: { min: '1.7.6' } }),
        ).toEqual(false);
      });

      then("instanceof helpful-errors' own class is false, by design", () => {
        expect(new ConstraintError('x')).not.toBeInstanceOf(
          upstream.ConstraintError,
        );
      });
    });

    when(
      '[t1] an assure rejection is classified by instanceof HelpfulError',
      () => {
        then(
          'the check reads false, while isHelpfulError reads true',
          async () => {
            const isPositive = (input: number): input is number => input > 0;
            const error = await getError(() =>
              asAssure(isPositive, { name: 'isPositive' })(-1),
            );
            expect(error).not.toBeInstanceOf(upstream.HelpfulError);
            expect(upstream.isHelpfulError(error)).toEqual(true);
          },
        );
      },
    );
  });
});
