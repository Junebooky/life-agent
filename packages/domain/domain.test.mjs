import test from 'node:test';
import assert from 'node:assert/strict';
import { per100, proteinPer1000Won, measurementDelta, rankCandidates, parseGarmentMeasurements } from './index.mjs';
test('normalizes nutrition', () => { assert.equal(per100(12,150),8); assert.equal(per100(36,400),9); });
test('compares value', () => { assert.equal(proteinPer1000Won(12,3000),4); });
test('compares garment measurements', () => { assert.deepEqual(measurementDelta([48,55,69,23],[50,58,73,24]),[2,3,4,1]); });
test('rejects invalid inputs', () => { assert.throws(() => per100(1,0)); assert.throws(() => proteinPer1000Won(-1,3)); assert.throws(() => measurementDelta([1],[2,3])); });

test('weighted ranking responds to priorities',()=>{const c=[{id:'a',scores:[90,40]},{id:'b',scores:[50,95]}];assert.equal(rankCandidates(c,[100,0])[0].id,'a');assert.equal(rankCandidates(c,[0,100])[0].id,'b');assert.equal(rankCandidates(c,[50,50])[0].score,72.5)});
test('zero weights produce no recommendation',()=>assert.deepEqual(rankCandidates([{id:'a',scores:[50]}],[0]),[]));
test('invalid weights and scores are rejected',()=>{assert.throws(()=>rankCandidates([{id:'a',scores:[100]}],[-1]));assert.throws(()=>rankCandidates([{id:'a',scores:[101]}],[1]));assert.throws(()=>rankCandidates([{id:'a',scores:[1,2]}],[1]));assert.throws(()=>rankCandidates([{id:'a',scores:[1]},{id:'a',scores:[2]}],[1]));});
test('ties are deterministic',()=>assert.deepEqual(rankCandidates([{id:'b',scores:[80]},{id:'a',scores:[80]}],[50]).map(x=>x.id),['a','b']));

test('parses four explicit garment dimensions',()=>assert.deepEqual(parseGarmentMeasurements(['48','55.5','69','23']),[48,55.5,69,23]));
test('rejects blank, malformed and out of range garment dimensions',()=>{for(const v of [['','55','69','23'],['0','55','69','23'],['NaN','55','69','23'],['201','55','69','23'],['4e1','55','69','23'],['48']])assert.throws(()=>parseGarmentMeasurements(v));});
