import test from 'node:test';import assert from 'node:assert/strict';import {purchaseValue} from './spending.mjs';
test('cost per use includes estimated maintenance',()=>assert.deepEqual(purchaseValue({price:59000,maintenance:1000,uses:40,budget:100000,similarCount:2}),{totalCost:60000,costPerUse:1500,remainingBudget:41000,withinBudget:true,similarCount:2}));
test('purchase budget compares initial price, not lifetime cost',()=>assert.equal(purchaseValue({price:100,maintenance:500,uses:10,budget:100}).withinBudget,true));
test('unknown budget stays unknown',()=>assert.equal(purchaseValue({price:100,uses:1}).remainingBudget,null));
test('over budget remains signed',()=>assert.equal(purchaseValue({price:100,uses:1,budget:0}).remainingBudget,-100));
test('invalid estimates are rejected',()=>{for(const input of [{price:0,uses:1},{price:1,uses:0},{price:1.1,uses:1},{price:1,uses:1,maintenance:-1},{price:1,uses:1,budget:NaN},{price:1,uses:1,similarCount:-1}])assert.throws(()=>purchaseValue(input));});
