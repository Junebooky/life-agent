import test from 'node:test';
import assert from 'node:assert/strict';
import { per100, proteinPer1000Won, measurementDelta } from './index.mjs';
test('normalizes nutrition', () => { assert.equal(per100(12,150),8); assert.equal(per100(36,400),9); });
test('compares value', () => { assert.equal(proteinPer1000Won(12,3000),4); });
test('compares garment measurements', () => { assert.deepEqual(measurementDelta([48,55,69,23],[50,58,73,24]),[2,3,4,1]); });
test('rejects invalid inputs', () => { assert.throws(() => per100(1,0)); assert.throws(() => proteinPer1000Won(-1,3)); assert.throws(() => measurementDelta([1],[2,3])); });
