import test from 'node:test';import assert from 'node:assert/strict';import {bodyEase,parseBodyCircumference} from './bodyEase.mjs';
test('body ease compares circumference to twice flat chest width',()=>assert.deepEqual(bodyEase('tee',[48,55,70,23],98),{body:98,garment:110,ease:12}));
test('negative ease remains negative without a fit prediction',()=>assert.equal(bodyEase('tee',[48,46,70,23],98).ease,-6));
test('pants use flat waistband width not thigh width',()=>assert.equal(bodyEase('pants',[40,30,28,20,100],84).ease,-4));
test('invalid measurements are rejected',()=>{for(const v of ['','0','NaN','301','1e2','-4'])assert.throws(()=>parseBodyCircumference(v));assert.equal(parseBodyCircumference('98.5'),98.5);assert.throws(()=>bodyEase('tee',[48],98));assert.throws(()=>bodyEase('tee',[48,55],0));});
