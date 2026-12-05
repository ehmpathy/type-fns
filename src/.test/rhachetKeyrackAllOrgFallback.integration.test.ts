import { given, then, when } from 'test-fns';

import { dirname, join } from 'node:path';

/**
 * .what = clamp for patches/rhachet@1.55.1.patch — keyrack falls back from a repo org to `@all`
 * .why = `@all.$env.KEY` is meant to serve every org, yet stock rhachet 1.55.1 probes only
 *        `$org.$env.KEY` then `$org.all.KEY`, so `ehmpathy.test.OPENROUTER_API_KEY` reads absent
 *        while `@all.test.OPENROUTER_API_KEY` sits unlocked. pnpm here sets `ignorePatchFailures`, so a
 *        patch that fails to apply is silent; this test is red on stock, green on the patch.
 *        drop it with the patch once ehmpathy/rhachet#913 ships the fallback
 * .note = the probe list is internal (rhachet `exports` omits it), so it is reached by path from
 *         the installed package root
 */
const rhachetRoot = dirname(require.resolve('rhachet/package.json'));
// .note = a require by path, since the module is absent from rhachet's `exports`
const { getAllKeyrackProbeSlugs } = require(
  join(
    rhachetRoot,
    'dist/domain.operations/keyrack/reach/getAllKeyrackProbeSlugs.js',
  ),
) as { getAllKeyrackProbeSlugs: (input: { slug: string }) => string[] };

describe('rhachet keyrack @all fallback (patch clamp)', () => {
  given('[case1] a repo-org slug at a specific env', () => {
    when('[t0] the probe list is built', () => {
      then('it probes the org first, then @all, env before env=all', () => {
        expect(
          getAllKeyrackProbeSlugs({ slug: 'ehmpathy.test.OPENROUTER_API_KEY' }),
        ).toEqual([
          'ehmpathy.test.OPENROUTER_API_KEY',
          'ehmpathy.all.OPENROUTER_API_KEY',
          '@all.test.OPENROUTER_API_KEY',
          '@all.all.OPENROUTER_API_KEY',
        ]);
      });
    });
  });

  given('[case2] a repo-org slug already at env=all', () => {
    when('[t0] the probe list is built', () => {
      then('it probes the org, then @all.all', () => {
        expect(getAllKeyrackProbeSlugs({ slug: 'ehmpathy.all.FOO' })).toEqual([
          'ehmpathy.all.FOO',
          '@all.all.FOO',
        ]);
      });
    });
  });

  given('[case3] an @all slug', () => {
    when('[t0] the probe list is built', () => {
      then('it adds no second @all tier', () => {
        expect(getAllKeyrackProbeSlugs({ slug: '@all.test.FOO' })).toEqual([
          '@all.test.FOO',
          '@all.all.FOO',
        ]);
      });
    });
  });
});
