import { make, Controller } from '../index';
import { PictModel } from '../pict';

const factors = {
  A: ['a1', 'a2', 'a3', 'a4'],
  B: ['b1', 'b2', 'b3'],
  C: ['c1', 'c2', 'c3'],
  D: ['d1', 'd2'],
};

const keyOf = (row: any, keys: string[]) => keys.map((k) => `${k}=${row[k]}`).join('|');

const countTriples = (rows: any[]) => {
  const names = Object.keys(factors);
  const covered = new Set<string>();
  for (const row of rows) {
    for (let a = 0; a < names.length; a++)
      for (let b = a + 1; b < names.length; b++)
        for (let c = b + 1; c < names.length; c++)
          covered.add(keyOf(row, [names[a], names[b], names[c]]));
  }
  return covered.size;
};
// 4*3*3 + 4*3*2 + 4*3*2 + 3*3*2
const ALL_TRIPLES = 102;

describe('option normalization', () => {
  let warn: jest.SpyInstance;
  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
  });

  it('accepts the v2 name "length" as an alias of "strength" and warns', () => {
    const rows = make(factors, { length: 3 } as any);
    expect(countTriples(rows)).toBe(ALL_TRIPLES);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/"length" was renamed to "strength"/);
  });

  it('produces the same array for length: 3 and strength: 3', () => {
    const viaLength = make(factors, { length: 3 } as any);
    const viaStrength = make(factors, { strength: 3 });
    expect(viaLength).toEqual(viaStrength);
  });

  it('prefers "strength" when both are given', () => {
    const ctrl = new Controller(factors, { strength: 2, length: 3 } as any);
    expect(ctrl.strength).toBe(2);
    expect(warn.mock.calls[0][0]).toMatch(/ignoring length: 3/);
  });

  it('warns on unknown options', () => {
    make(factors, { strenght: 3 } as any);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/unknown option "strenght"/);
  });

  it('gives a v2 hint for "seed" and "preFilter"', () => {
    make(factors, { seed: 42, preFilter: () => true } as any);
    const messages = warn.mock.calls.map((c) => c[0]);
    expect(messages.some((m) => /"seed".*"salt"/.test(m))).toBe(true);
    expect(messages.some((m) => /"preFilter".*constraints/.test(m))).toBe(true);
  });

  it('does not warn for known options', () => {
    make(factors, { strength: 2, salt: 'x', tolerance: 0, constraints: [], presets: [] });
    expect(warn).not.toHaveBeenCalled();
  });

  it('does not warn through PictModel', () => {
    const model = new PictModel('A: 1, 2\nB: 3, 4\nC: 5, 6\nIF [A] = 1 THEN [B] = 3;');
    model.make({ strength: 2 });
    expect(warn).not.toHaveBeenCalled();
  });
});
