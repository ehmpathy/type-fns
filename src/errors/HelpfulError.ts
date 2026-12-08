/**
 * .what = type-fns' internal mirror of helpful-errors@1.7.5's `HelpfulError`
 * .why = type-fns is a leaf: it can not depend on helpful-errors, which depends on type-fns. the
 *        mirror renders every error byte for byte as helpful-errors would, so a consumer reads the
 *        same message, metadata, code, json, class names, and brand
 * .note = not exported from the package index; consumers reach it only as the base class of
 *         `AssureIsOfTypeRejectionError`
 * .note = imports only leaf modules, since `withAssure` extends this class
 */
import { isPresentAssess } from '@/src/checks/isPresent.assess';
import { omit } from '@/src/companions/omit';

/**
 * .what = error code with optional http status, machine-readable slug, and unix exit code
 */
export type HelpfulErrorCode = {
  http?: number;
  slug?: string;
  exit?: number;
};

/**
 * .what = the metadata an error carries; `cause` names the error that triggered it
 * .note = `any` values, to match helpful-errors' public shape exactly; metadata is free-form by contract
 */
export type HelpfulErrorMetadata = Record<string, any> & {
  cause?: Error;
};

/**
 * .what = constructor type for HelpfulError and subclasses
 */
export type HelpfulErrorConstructor = new (
  message: string,
  metadata?: any,
) => HelpfulError<any>;

/**
 * .what = the realm-global brand key helpful-errors stamps on its `HelpfulError`
 * .why = `isHelpfulError` from any copy of helpful-errors reads it, so type-fns errors still pass
 */
const MARK_AS_HELPFUL_ERROR = Symbol.for('helpful-errors');

/**
 * .what = the helpful-errors version this mirror renders as, stamped as the brand's value
 * .note = it stays at the version last mirrored, never at the devDependency's. when a bump of the devDependency fails
 *         the parity or brand tests in `HelpfulError.test.ts`, re-mirror the changed members from the new version, then
 *         move this constant to match; or pin the devDependency back
 */
const HELPFUL_ERRORS_VERSION_MIRRORED = '1.7.5';

/**
 * .what = whether metadata renders as pretty json; read once at module load, as helpful-errors does
 * .why = a dependency on the global process env, frozen at import, kept on purpose: the mirror must render
 *        byte for byte as helpful-errors does, which reads `ERROR_EXPAND` the same way. a test that varies
 *        it must load a fresh module registry
 * .note = a realm with no `process` reads as expanded, which is what an absent var reads as; the guard keeps
 *         a browser bundle of type-fns from a `ReferenceError` at import, and changes no render
 */
const SHOULD_EXPAND_ERROR =
  typeof process === 'undefined' || process.env.ERROR_EXPAND !== 'false';

/**
 * .what = the class-level statics a subclass may declare
 */
type HelpfulErrorStatics = {
  code?: HelpfulErrorCode;
  emoji?: string;
};

/**
 * .what = the statics of an error class, `emoji` included, which the base class does not declare
 * .why = a declared `static emoji` on the base would add a member to the emitted .d.ts of
 *        `AssureIsOfTypeRejectionError`; read through this shape, the .d.ts stays as helpful-errors' is
 */
const asHelpfulErrorStatics = (input: {
  of: typeof HelpfulError;
}): HelpfulErrorStatics => input.of;

/**
 * .what = an error that carries metadata, so its future observer can see what happened
 */
export class HelpfulError<
  TMetadata extends HelpfulErrorMetadata = HelpfulErrorMetadata,
> extends Error {
  /**
   * .what = default error code for this error class
   * .why = enables subclasses to declare baked-in codes
   */
  public static code: HelpfulErrorCode | undefined = undefined;

  /**
   * .what = the original message, metadata, cause, and code, before the message render
   * .why = `redact` rebuilds from them, and the `code` accessor reads the instance code from them
   */
  private declare readonly original: {
    message: string;
    metadata: TMetadata | undefined;
    cause: Error | undefined;
    code: HelpfulErrorCode | null | undefined;
  };

  constructor(
    message: string,
    ...[metadata]: HelpfulErrorMetadata extends TMetadata
      ? [metadata?: TMetadata]
      : [metadata: TMetadata]
  ) {
    // omit code and cause from the rendered metadata
    const metadataForMessage = metadata
      ? omit(metadata, ['cause', 'code'])
      : null;

    // build the full message: the prefixed message, then the rendered metadata
    const fullMessage = asErrorMessage({
      name: new.target.name,
      emoji: asHelpfulErrorStatics({ of: new.target }).emoji ?? null,
      message,
      metadata: metadataForMessage,
    });
    super(fullMessage, metadata?.cause ? { cause: metadata.cause } : undefined);

    // keep the original message, metadata, cause, and code; non-enumerable, so json skips it
    Object.defineProperty(this, 'original', {
      value: {
        message,
        metadata,
        cause: metadata?.cause,
        code: metadata?.code,
      },
      enumerable: false,
      writable: false,
      configurable: false,
    });
  }

  /**
   * .what = accessor for merged error code (class + instance)
   * .why = a subclass bakes in its code (`ConstraintError` → exit 2); an instance may add a slug or opt out with null
   */
  get code(): HelpfulErrorCode | undefined {
    // .note = cast: ts types `this.constructor` as `Function`; at runtime it is this class or a subclass. removal path: none, a ts lib limit
    const classCode = asHelpfulErrorStatics({
      of: this.constructor as typeof HelpfulError,
    }).code;
    const instanceCode = this.original.code;
    if (instanceCode === null) return undefined;
    if (!classCode && !instanceCode) return undefined;
    return { ...classCode, ...instanceCode };
  }

  /**
   * .what = public accessor for the metadata passed to the error, `code` excluded
   * .why = an observer reads what happened without the code, which `.code` already carries
   */
  get metadata(): HelpfulErrorMetadata extends TMetadata
    ? TMetadata | undefined
    : TMetadata {
    // .note = cast: the return type is helpful-errors' conditional generic, kept identical for the .d.ts; ts
    //         can not narrow it from a runtime check. removal path: none while the .d.ts must match
    const raw = this.original.metadata;
    if (!raw) return raw as any;
    return omit(raw, ['code']) as any;
  }

  /**
   * .what = throws an error of this class, for convenience
   * .why = lets a guard read as one line: `ConstraintError.throw('no swell', { spot })`
   */
  public static throw<T extends typeof HelpfulError>(
    this: T,
    message: string,
    metadata?: InstanceType<T> extends HelpfulError<infer M>
      ? M
      : HelpfulErrorMetadata,
  ): never {
    // .note = cast: the constructor's rest tuple is conditional on TMetadata, which ts can not infer for a
    //         generic `this`. removal path: none while the signature must match helpful-errors' .d.ts
    throw new this(message, metadata as any);
  }

  /**
   * .what = wraps a function so any error it throws is rethrown as this class, with the original as cause
   * .why = adds context to a failure at the boundary where it is caught, without a hand-written try/catch
   */
  public static wrap<
    T extends HelpfulErrorConstructor,
    TLogic extends (...args: any[]) => Promise<any>,
  >(
    this: T,
    logic: TLogic,
    options: { message: string; metadata: Record<string, any> },
  ): (...args: Parameters<TLogic>) => Promise<Awaited<ReturnType<TLogic>>>;
  public static wrap<
    T extends HelpfulErrorConstructor,
    TLogic extends (...args: any[]) => any,
  >(
    this: T,
    logic: TLogic,
    options: { message: string; metadata: Record<string, any> },
  ): (...args: Parameters<TLogic>) => ReturnType<TLogic>;
  public static wrap(
    this: HelpfulErrorConstructor,
    logic: (...args: any[]) => any,
    options: { message: string; metadata: Record<string, any> },
  ): (...args: any[]) => any {
    return withHelpfulError({ logic, variant: this, ...options });
  }

  /**
   * .what = a redacted clone of the error, stripped of the named parts
   * .why = lets a caller surface an error past a trust boundary without its sensitive metadata or cause
   */
  public redact(parts: Array<'metadata' | 'cause'>): this {
    // keep only the parts not named for redaction
    const metadataNext = asMetadataRedacted({
      metadata: this.original.metadata ?? null,
      cause: this.original.cause ?? null,
      parts,
    });

    // rebuild the error from its original message and the kept parts
    // .note = cast: ts types `this.constructor` as `Function` and `new` as the base; at runtime both are this
    //         instance's own class, so the clone is `this`'s type. removal path: none, a ts lib limit
    const Constructor = this.constructor as HelpfulErrorConstructor;
    return new Constructor(this.original.message, metadataNext) as this;
  }

  /**
   * .what = an override that serializes the error to json expressively
   * .why = a log of the error keeps its message, metadata, and slug code, where a bare Error serializes to `{}`
   * .note = the `this: T` signature matches helpful-errors' public declaration exactly
   */
  public toJSON<T extends typeof HelpfulError>(this: T): Record<string, any> {
    // .note = cast: the declared `this` type is helpful-errors' own; at runtime `this` is the instance.
    //         removal path: none while the signature must match helpful-errors' .d.ts
    const self = this as unknown as HelpfulError & Record<string, unknown>;
    return asErrorJson({ error: self });
  }
}

// stamp the realm-global brand, locked as helpful-errors locks it
Object.defineProperty(HelpfulError, MARK_AS_HELPFUL_ERROR, {
  value: HELPFUL_ERRORS_VERSION_MIRRORED,
  writable: false,
  enumerable: false,
  configurable: false,
});

/**
 * .what = wraps a procedure so any error it throws is rethrown as the variant, with the original as cause
 * .why = backs `HelpfulError.wrap`
 */
const withHelpfulError = (input: {
  logic: (...args: any[]) => any;
  variant: HelpfulErrorConstructor;
  message: string;
  metadata: Record<string, any>;
}): ((...args: any[]) => any) => {
  const Constructor = input.variant;

  // rethrow an Error as the variant, with it as cause; a non-Error rethrows as is
  const throwAsVariant = (error: unknown): never => {
    if (!(error instanceof Error)) throw error;
    throw new Constructor(input.message, {
      ...input.metadata,
      cause: error,
    });
  };
  return (...args: any[]) => {
    try {
      const result = input.logic(...args);
      if (result instanceof Promise) return result.catch(throwAsVariant);
      return result;
    } catch (error) {
      return throwAsVariant(error);
    }
  };
};

/**
 * .what = the message prefix: emoji and class name, or class name alone, or naught for the bare base
 * .why = a subclass names itself in every message; the base class names itself only beside an emoji
 */
const asMessagePrefix = (input: {
  name: string;
  emoji: string | null;
}): string => {
  if (input.emoji) return `${input.emoji} ${input.name}: `;
  if (input.name !== 'HelpfulError') return `${input.name}: `;
  return '';
};

/**
 * .what = the metadata as json, pretty or compact per `ERROR_EXPAND`; null when there is none to show
 * .why = a human reads pretty json in a terminal; a log pipeline asks for one line via `ERROR_EXPAND=false`
 */
const asMetadataRender = (input: {
  metadata: Record<string, unknown> | null;
}): string | null => {
  if (!input.metadata || !Object.keys(input.metadata).length) return null;
  if (SHOULD_EXPAND_ERROR) return JSON.stringify(input.metadata, null, 2);
  return JSON.stringify(input.metadata);
};

/**
 * .what = the full error message: the prefixed message, then the metadata render, a blank line apart
 * .why = an observer reads the message first; it names the class, the event, and its context
 */
const asErrorMessage = (input: {
  name: string;
  emoji: string | null;
  message: string;
  metadata: Record<string, unknown> | null;
}): string =>
  [
    asMessagePrefix({ name: input.name, emoji: input.emoji }) + input.message,
    asMetadataRender({ metadata: input.metadata }),
  ]
    .filter(isPresentAssess)
    .join('\n\n');

/**
 * .what = the metadata a redacted clone keeps: all of it, only its cause, all but its cause, or none
 * .why = `redact` strips each named part and keeps the rest, so a clone past a trust boundary carries no secret
 */
const asMetadataRedacted = (input: {
  metadata: HelpfulErrorMetadata | null;
  cause: Error | null;
  parts: Array<'metadata' | 'cause'>;
}): HelpfulErrorMetadata | undefined => {
  const shouldIncludeMetadata = !input.parts.includes('metadata');
  const shouldIncludeCause = !input.parts.includes('cause');
  if (!shouldIncludeMetadata && !shouldIncludeCause) return undefined;
  if (shouldIncludeMetadata && shouldIncludeCause)
    return input.metadata ?? undefined;
  if (shouldIncludeCause && input.cause) return { cause: input.cause };
  if (shouldIncludeMetadata && input.metadata)
    return omit(input.metadata, ['cause']);
  return undefined;
};

/**
 * .what = the json of an error: its own fields in sorted order, the private `original` excluded, then its
 *         code, only when the code has a slug
 * .why = a log keeps what an observer needs, in a stable order, without the internal original
 */
const asErrorJson = (input: {
  error: HelpfulError & Record<string, unknown>;
}): Record<string, unknown> => {
  const keysOwn = Object.getOwnPropertyNames(input.error)
    .filter((key) => key !== 'original')
    .sort();
  const code = input.error.code;
  return {
    ...Object.fromEntries(keysOwn.map((key) => [key, input.error[key]])),
    ...(code?.slug ? { code } : {}),
  };
};
