import test from 'node:test';
import {once} from 'node:events';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import health from '../../api/health.js';

test('health uses a real HTTP connection and a fixed server-side comparison', async t => {
  const server=createServer(health).listen(0,'127.0.0.1');
  t.after(()=>server.close());
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+'/api/health';
  const get=await fetch(url);
  assert.equal(get.status,200);
  assert.match(get.headers.get('content-type'),/^application\/json/);
  assert.equal(get.headers.get('cache-control'),'no-store');
  assert.deepEqual(await get.json(),{service:'life-agent',comparison:true});
  const head=await fetch(url,{method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
  const post=await fetch(url,{method:'POST',body:'test'});
  assert.equal(post.status,405);
  assert.equal(post.headers.get('allow'),'GET, HEAD');
  assert.deepEqual(await post.json(),{error:'method_not_allowed'});
});
