import * as upstream from 'helpful-errors';
import { getError, given, then, when } from 'test-fns';

import { asErrorRender } from '@/src/.test/asErrorRender';
import { asAssure } from '@/src/wrappers/withAssure';

import { BadRequestError } from './BadRequestError';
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
    description: 'redact the metadata and the cause both',
    act: async ({ ConstraintError }) =>
      new ConstraintError('payment failed', {
        card: '1234',
        cause: new Error('declined'),
      }).redact(['metadata', 'cause']),
  },
  {
    description: 'redact none of the parts, so metadata and cause both stay',
    act: async ({ ConstraintError }) =>
      new ConstraintError('payment failed', {
        card: '1234',
        cause: new Error('declined'),
      }).redact([]),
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
    // minted once; each then reads it, and none mutates it
    const minted: ConstraintError = new ConstraintError('no swell');

    when('[t0] helpful-errors checks it', () => {
      then('isHelpfulError is true, via the brand', () => {
        expect(upstream.isHelpfulError(minted)).toEqual(true);
      });

      then('a version gate at 1.7.5 passes, and one above it fails', () => {
        const error = minted;
        expect(
          upstream.isHelpfulError(error, { version: { min: '1.7.5' } }),
        ).toEqual(true);
        expect(
          upstream.isHelpfulError(error, { version: { min: '1.7.6' } }),
        ).toEqual(false);
      });

      // a clamp of today's break (F5): it goes red the day helpful-errors ships a brand-aware instanceof, which retires it
      then("instanceof helpful-errors' own class is false, by design", () => {
        expect(minted).not.toBeInstanceOf(upstream.ConstraintError);
      });

      // the compile-time twin of the clamp above: both classes carry a private `original`, which typescript matches by owner
      then(
        "it does not assign to a parameter typed with helpful-errors' class",
        () => {
          const asUpstream = (input: {
            error: upstream.HelpfulError;
          }): upstream.HelpfulError => input.error;
          // @ts-expect-error: the mirror is no subclass of helpful-errors' own, so its private member differs
          asUpstream({ error: minted });
        },
      );
    });

    when('[t1] the cure for the compile-time break is applied', () => {
      then(
        'an Error-typed parameter narrows by isHelpfulError, and reads',
        () => {
          const asMessage = (input: { error: Error }): string | null =>
            upstream.isHelpfulError(input.error) ? input.error.message : null;
          expect(asMessage({ error: minted })).toContain('no swell');
        },
      );

      // the unsafe form, pinned so the cure text stays honest: both classes carry a private `original`, so the guard intersects them to `never`
      then(
        'a value typed as the mirror class reads as never once narrowed',
        () => {
          if (upstream.isHelpfulError(minted)) {
            // @ts-expect-error: narrowed to never, so no member exists
            expect(minted.message).toBeDefined();
          }
        },
      );
    });

    when(
      '[t2] an assure rejection is classified by instanceof HelpfulError',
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

  given('[case3] the member surface of each mirrored class', () => {
    when('[t0] its own statics and prototype members are listed', () => {
      then('they match those of the class in helpful-errors', () => {
        const asMembers = (input: { Class: Function }) => ({
          statics: Object.getOwnPropertyNames(input.Class).sort(),
          prototype: Object.getOwnPropertyNames(input.Class.prototype).sort(),
        });

        // a bump of helpful-errors that adds a member shows here, before a consumer finds the gap
        // fix: re-mirror the member in src/errors, then move HELPFUL_ERRORS_VERSION_MIRRORED, or pin the devDependency back
        expect(asMembers({ Class: HelpfulError })).toEqual(
          asMembers({ Class: upstream.HelpfulError }),
        );
        expect(asMembers({ Class: ConstraintError })).toEqual(
          asMembers({ Class: upstream.ConstraintError }),
        );
        expect(asMembers({ Class: BadRequestError })).toEqual(
          asMembers({ Class: upstream.BadRequestError }),
        );
      });

      // the brand is a symbol key, so the name lists above skip it; its value is the version the mirror stamps
      then('the brand it stamps equals the one helpful-errors stamps', () => {
        const asBrand = (input: { Class: Function }) =>
          (input.Class as unknown as Record<symbol, unknown>)[
            Symbol.for('helpful-errors')
          ];
        expect(asBrand({ Class: HelpfulError })).toEqual(
          asBrand({ Class: upstream.HelpfulError }),
        );
      });
    });
  });
});
