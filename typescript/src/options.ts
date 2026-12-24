import { FactorsType, OptionsType } from "./types";

const KNOWN_OPTIONS = new Set<string>([
  "strength",
  "subModels",
  "weights",
  "presets",
  "sorter",
  "criterion",
  "salt",
  "tolerance",
  "constraints",
  "comparer",
]);

/** Hints for option names that existed in v2 but were renamed or removed in v3. */
const V2_HINTS: { [key: string]: string } = {
  seed: 'renamed to "salt" in v3 (the hash-sorter seed)',
  preFilter: 'removed in v3; use declarative "constraints" instead',
  postFilter: 'removed in v3; use declarative "constraints" instead',
};

/**
 * Normalize user-supplied options:
 * - `length` (the v2 name) is accepted as a deprecated alias of `strength`.
 * - Unknown keys trigger a `console.warn`, because silently ignoring them
 *   makes typos (or v2-era names) produce a valid-looking but weaker array.
 */
export const normalizeOptions = <T extends FactorsType>(
  options: OptionsType<T>,
): OptionsType<T> => {
  const raw = options as OptionsType<T> & { length?: number };
  let normalized: OptionsType<T> = options;

  if (raw.length !== undefined) {
    const { length, ...rest } = raw;
    if (rest.strength === undefined) {
      console.warn(
        `covertable: option "length" was renamed to "strength" in v3; treating length: ${length} as strength: ${length}.`,
      );
      normalized = { ...rest, strength: length };
    } else {
      console.warn(
        `covertable: option "length" was renamed to "strength" in v3; ignoring length: ${length} because strength: ${rest.strength} is also given.`,
      );
      normalized = rest;
    }
  }

  for (const key of Object.keys(normalized)) {
    if (KNOWN_OPTIONS.has(key)) continue;
    const hint = V2_HINTS[key];
    console.warn(
      hint
        ? `covertable: option "${key}" is ignored: ${hint}.`
        : `covertable: unknown option "${key}" is ignored. Known options: ${[...KNOWN_OPTIONS].join(", ")}.`,
    );
  }
  return normalized;
};
