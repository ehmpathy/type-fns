import { HelpfulError, type HelpfulErrorCode } from './HelpfulError';

/**
 * .what = type-fns' internal mirror of helpful-errors@1.7.5's `BadRequestError`
 * .why = keeps the class name in the chain `HelpfulError → BadRequestError → ConstraintError`, which
 *        name-based classifiers read when `instanceof` fails across copies
 */
export class BadRequestError extends HelpfulError {
  public static override code: HelpfulErrorCode | undefined = { http: 400 };
}
