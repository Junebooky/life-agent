import test from 'node:test';
import assert from 'node:assert/strict';
import {purchaseAmounts, purchaseValue, comparePurchases} from './index.mjs';

const first = Object.freeze({price:59000, maintenance:1000, budget:59000, uses:40});
const second = Object.freeze({price:40000, uses:20});
test('all purchase fields accept the same KRW formats as Lens and Memory', () => {
  const values = purchaseAmounts({price:'59,000원', budget:' 100,000 원 ', maintenance:'0원'});
  assert.deepEqual(values, {price:59000, budget:100000, maintenance:0});
  assert.equal(purchaseAmounts({price:'1', budget:' ', maintenance:'0'}).budget, null);
  assert.equal(purchaseAmounts({price:'1', budget:'0', maintenance:'0'}).budget, 0);
});
test('invalid paste never turns into a zero, a blank budget, or a valid price', () => {
  for (const field of ['price','maintenance','budget']) {
    for (const value of ['-1','1.2','1,00','99999999999','1,000,000,001원','1e3','50,000~60,000원']) {
      const values = purchaseAmounts({price:'1',budget:'',maintenance:'0',[field]:value});
      assert.ok(Number.isNaN(values[field]));
      assert.throws(()=>purchaseValue({...values,uses:40}), RangeError);
    }
  }
});
test('comparison switches cost order without changing either saved estimate', () => {
  assert.equal(comparePurchases(first, second).difference, -500);
  const same = comparePurchases(first, second, 40);
  assert.equal(same.difference, 500);
  assert.equal(same.first.totalCost, 60000);
  assert.equal(same.first.remainingBudget, 0);
  assert.equal(second.uses, 20);
});
test('ties, sub-won differences and invalid use counts', () => {
  assert.equal(comparePurchases(first, {price:60000,uses:40}).difference, 0);
  assert.ok(comparePurchases(first, {price:60001,uses:40}).difference < 0);
  for (const n of [0,1.5,NaN,10001]) assert.throws(()=>comparePurchases(first,second,n), RangeError);
});
