import { BadRequestError } from './BadRequestError';
import type { HelpfulErrorCode } from './HelpfulError';

/**
 * .what = type-fns' internal mirror of helpful-errors@1.7.5's `ConstraintError`
 * .why = a caller fault: http 400, exit 2, and the ✋ prefix, as helpful-errors renders it
 */
export class ConstraintError extends BadRequestError {
  public static override code: HelpfulErrorCode | undefined = {
    http: 400,
    exit: 2,
  };
  public static emoji = '✋';
}
