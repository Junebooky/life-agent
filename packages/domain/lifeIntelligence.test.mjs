import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWon,extractProductText,confirmProduct,confirmMemory} from './lifeIntelligence.mjs';
test('explicit Korean label extraction',()=>assert.deepEqual(extractProductText('상품명: Cotton Tee\n판매가: 59,000원\n배송비: 무료'),{name:'Cotton Tee',price:59000,issues:[],ignored:1}));
test('no guessed prices or multiple prices',()=>{assert.equal(extractProductText('상품명: Tee\n가격: 1000원\n판매가: 2000원').price,null);assert.equal(extractProductText('Tee 59000원').price,null);assert.equal(extractProductText('가격: $20').price,null);});
test('strict won parsing',()=>{for(const v of ['5,90','1e5','-1','0','1.5','무료','59,000원~'])assert.throws(()=>parseWon(v));assert.equal(parseWon('0',{allowZero:true}),0);});
test('confirmed product rejects empty name',()=>{assert.throws(()=>confirmProduct(' ','100'));assert.deepEqual(confirmProduct(' Tee ','100'),{name:'Tee',price:100});});
test('general memory requires text',()=>{assert.throws(()=>confirmMemory({kind:'fact',scope:'general',text:' '}));assert.deepEqual(confirmMemory({kind:'experience',scope:'general',text:' 좋아요 '}),{kind:'experience',scope:'general',text:'좋아요'});});
test('purchase preference validation',()=>{assert.equal(confirmMemory({kind:'preference',scope:'budget',text:'',value:'100,000원'}).value,100000);assert.equal(confirmMemory({kind:'preference',scope:'uses',text:'',value:'40'}).value,40);assert.throws(()=>confirmMemory({kind:'fact',scope:'budget',text:'',value:'100'}));assert.throws(()=>confirmMemory({kind:'preference',scope:'uses',text:'',value:'43'}));});
