import test from 'node:test';
import assert from 'node:assert/strict';
import {garmentGeometry,fitGeometryBounds} from './fitGeometry.mjs';
test('shirt guides preserve measured length, shoulder, chest and sleeve',()=>{const g=garmentGeometry('tee',[48,55,69,23]);assert.ok(g);for(const l of g.guides)assert.ok(Math.abs(Math.hypot(l.x2-l.x1,l.y2-l.y1)-l.value)<1e-8);});
test('pants preserve waist, thigh, rise, hem and length',()=>{const g=garmentGeometry('pants',[40,30,30,20,102]);assert.ok(g);for(const l of g.guides)assert.ok(Math.abs(Math.hypot(l.x2-l.x1,l.y2-l.y1)-l.value)<1e-8);});
test('same category uses identical vertex count for morphing',()=>{assert.equal(garmentGeometry('tee',[48,55,69,23]).points.length,garmentGeometry('tee',[52,61,75,25]).points.length);});
test('shared bounds include all geometries and guides',()=>{const gs=[garmentGeometry('tee',[48,55,69,23]),garmentGeometry('tee',[52,61,75,25])];const b=fitGeometryBounds(gs);for(const g of gs)for(let i=0;i<g.points.length;i+=2){assert.ok(g.points[i]>=b.x&&g.points[i]<=b.x+b.width);assert.ok(g.points[i+1]>=b.y&&g.points[i+1]<=b.y+b.height);}});
test('unsupported construction dimensions do not generate misleading outlines',()=>{assert.equal(garmentGeometry('pants',[40,30,110,20,100]),null);assert.equal(garmentGeometry('tee',[48,55,69]),null);assert.equal(garmentGeometry('tee',[48,180,69,23]),null);});
test('shirt collar circumference remains numeric only',()=>{const g=garmentGeometry('shirt',[48,55,70,60,40]);assert.ok(g);assert.equal(g.guides.length,4);});
