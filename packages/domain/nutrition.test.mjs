import test from 'node:test';
import assert from 'node:assert/strict';
import { nutritionFromLabel } from './nutrition.mjs';

const label = { name: ' A ', packageGrams: 200, proteinGrams: 20, sugarGrams: 4, priceWon: 4000, basis: 'package' };

test('converts whole package amounts and equivalent 100 g label to the same values', () => {
  const whole = nutritionFromLabel(label);
  assert.deepEqual(whole, { name: 'A', packageGrams: 200, priceWon: 4000, proteinPer100g: 10, sugarPer100g: 2, proteinPer1000Won: 5 });
  assert.deepEqual(nutritionFromLabel({ ...label, basis: '100g', proteinGrams: 10, sugarGrams: 2 }), whole);
});

test('rejects invalid mass, price, basis and physiologically impossible label totals', () => {
  for (const invalid of [{ name: ' ' }, { packageGrams: 0 }, { priceWon: 2.5 }, { priceWon: 0 }, { basis: 'serving' },
                         { proteinGrams: -1 }, { sugarGrams: 200 }, { sugarGrams: NaN },
                         { basis: '100g', proteinGrams: 100, sugarGrams: 1 }]) {
    assert.throws(() => nutritionFromLabel({ ...label, ...invalid }), RangeError);
  }
});

test('accepts zero listed nutrients without generating a non-finite score', () => {
  const result = nutritionFromLabel({ ...label, proteinGrams: 0, sugarGrams: 0 });
  assert.equal(result.proteinPer1000Won, 0);
  assert.equal(result.sugarPer100g, 0);
});

test('distinguishes malformed nutrient fields from an impossible combined weight', () => {
  for (const [values, key] of [[{ proteinGrams: NaN }, 'proteinGrams'], [{ sugarGrams: -1 }, 'sugarGrams'],
                               [{ proteinGrams: 101 }, 'proteinGrams'], [{ sugarGrams: 101 }, 'sugarGrams'],
                               [{ proteinGrams: 80, sugarGrams: 21 }, 'labelGrams']]) {
    assert.throws(() => nutritionFromLabel({ ...label, basis: '100g', ...values }), { name: 'RangeError', message: key });
  }
});
