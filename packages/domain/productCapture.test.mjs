import test from 'node:test';import assert from 'node:assert/strict';import {importFitTable,validFitSnapshot} from './productCapture.mjs';
test('header paste reorders named columns',()=>assert.deepEqual(importFitTable('tee','총장\t사이즈\t소매\t가슴 단면\t어깨\n70\tM\t23\t55\t48'),[{label:'M',measurements:[48,55,70,23]}]));
test('rejects ambiguous circumference header and duplicate columns',()=>{assert.throws(()=>importFitTable('tee','사이즈,어깨,가슴둘레,총장,소매\nM,48,110,70,23'));assert.throws(()=>importFitTable('tee','size,shoulder,shoulder,chestwidth,length,sleeve\nM,48,48,55,70,23'));});
test('imports explicit shirt flat width and actual collar circumference using retailer 옷길이',()=>{
 const head='사이즈,목둘레,옷길이,어깨너비,가슴단면,소매길이';
 assert.deepEqual(importFitTable('shirt',head+'\nS,42.6,75,53.6,59,58.6'),[{label:'S',measurements:[53.6,59,75,58.6,42.6]}]);
 assert.throws(()=>importFitTable('shirt',head.replace('가슴단면','가슴둘레')+'\nS,42.6,75,53.6,118,58.6'),/가슴 단면/);
});
test('supports existing rows and explicit inches',()=>assert.equal(importFitTable('tee','M,20,21,27,9','in')[0].measurements[0],50.8));
test('rejects incomplete pasted rows',()=>assert.throws(()=>importFitTable('tee','size,shoulder,chestwidth,length,sleeve\nM,48,55,70')));
const empty={version:1,body:{},references:[],experiences:[],products:{},preferences:{}};
test('valid snapshot and invalid version or dimensions',()=>{assert.equal(validFitSnapshot(empty),true);assert.equal(validFitSnapshot({...empty,version:2}),false);assert.equal(validFitSnapshot({...empty,body:{chest:0}}),false);assert.equal(validFitSnapshot({...empty,references:[{id:1,name:'Example',category:'tee',source:'user',measurements:[48,55]}]}),false);});
test('rejects malformed products and duplicate IDs',()=>{const r={id:1,name:'Example',category:'tee',source:'user',measurements:[48,55,69,23]};assert.equal(validFitSnapshot({...empty,references:[r,r]}),false);assert.equal(validFitSnapshot({...empty,products:{tee:{name:'Example',url:'javascript:alert(1)',source:'user',rows:[{label:'M',measurements:r.measurements}]}}}),false);});

test('saved selected reference must exist in same category',()=>{const r={id:1,name:'Example',category:'tee',source:'user',measurements:[48,55,69,23]};assert.equal(validFitSnapshot({...empty,references:[r],selectedReferences:{tee:1}}),true);assert.equal(validFitSnapshot({...empty,references:[r],selectedReferences:{pants:1}}),false);});
