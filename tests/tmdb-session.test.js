import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {openTmdbSession,readTmdb,enableTmdb,setTmdbRegion,disableTmdb,onProviderChange,noteQuota,quotaLeft} from '../js/provider/tmdb-session.js';
import {loadPoster,rasterType} from '../js/provider/tmdb-image.js';
import {TOKEN,REFUSED,transport} from './tmdb-fixtures.mjs';
const code=c=>e=>e?.name==='ProviderError'&&e.code===c&&!/synthetic|RAW-BODY/.test(e.message);
const own={enabled:true,token:TOKEN,region:'BE'};
function context(start={tmdb:own}){
 const x={settings:start,controller:new AbortController()};
 x.ctx={getExternalRequestSignal:()=>x.controller.signal,getAppDeviceSettings:async()=>structuredClone(x.settings),
  updateAppDeviceSettings:async change=>{x.settings=change(structuredClone(x.settings));}};
 return x;
}
test('a session needs the user setting, a read token and the Core D31 context',async()=>{
 await assert.rejects(openTmdbSession({}, {transport}),code('disabled'));
 for(const settings of [undefined,{},{tmdb:{...own,enabled:false}},{tmdb:{...own,token:'a'.repeat(32)}},{tmdbSynthetic:own}])
  await assert.rejects(openTmdbSession({...context().ctx,getAppDeviceSettings:async()=>settings},{transport}),code('disabled'));
});
test('the same signal is checked before and after the token is read; a read failure tells nothing',async()=>{
 const x=context();let reads=0;x.ctx.getAppDeviceSettings=async()=>{reads++;return {tmdb:own};};x.controller.abort();
 await assert.rejects(openTmdbSession(x.ctx,{transport}),code('aborted'));assert.equal(reads,0);
 const y=context();let release;y.ctx.getAppDeviceSettings=()=>new Promise(r=>{release=r;});
 const settled=assert.rejects(openTmdbSession(y.ctx,{transport}),code('aborted'));while(!release)await new Promise(setImmediate);y.controller.abort();release({tmdb:own});await settled;
 const z=context();z.ctx.getAppDeviceSettings=async()=>{z.ctx.getExternalRequestSignal=()=>new AbortController().signal;return {tmdb:own};};
 await assert.rejects(openTmdbSession(z.ctx,{transport}),code('aborted'));
 const bad=context();bad.ctx.getAppDeviceSettings=async()=>{throw Error('synthetic secret');};
 await assert.rejects(openTmdbSession(bad.ctx,{transport}),code('disabled'));
});
test('requests carry the token in the header only; abort closes the session and clears its memory',async()=>{
 const x=context(),adapter=await openTmdbSession(x.ctx,{transport:async(url,init)=>{
  assert.equal(init.headers.Authorization,'Bearer '+TOKEN);assert.ok(!url.includes('synthetic'));return transport(url,init);}});
 try{
  assert.equal((await adapter.details('movie',910001)).value.title,'Voorbeeldfilm Aurora');assert.equal((await adapter.availability('movie',910001)).region,'BE');
  assert.equal(adapter.getStatus().cacheEntries,2);assert.ok(!JSON.stringify(adapter.getStatus()).includes('synthetic'));
  x.controller.abort();assert.equal(adapter.getStatus().closed,true);assert.equal(adapter.getStatus().cacheEntries,0);await assert.rejects(adapter.details('movie',910001),code('aborted'));
 }finally{adapter.close();}
});
test('a token is stored only after TMDB accepts it; other settings stay; switching off removes it',async()=>{
 const x=context({other:'keep',tmdbSynthetic:{enabled:true}});let changes=0;onProviderChange(()=>{changes++;});
 assert.deepEqual(await readTmdb(x.ctx),{enabled:false,region:'NL'});
 for(const token of ['a'.repeat(32),'',null])await assert.rejects(enableTmdb(x.ctx,{token},{transport}),code('disabled'));
 await assert.rejects(enableTmdb(x.ctx,{token:REFUSED},{transport}),code('auth'));
 await assert.rejects(enableTmdb(x.ctx,{token:TOKEN},{transport:async()=>{throw Error('synthetic');}}),code('network'));
 await assert.rejects(enableTmdb(x.ctx,{token:TOKEN,region:'ZZ'},{transport}),code('disabled'));
 const late=context({});await assert.rejects(enableTmdb(late.ctx,{token:TOKEN},{transport:async(...a)=>{late.controller.abort();return transport(...a);}}),code('aborted'));assert.deepEqual(late.settings,{});
 assert.deepEqual(x.settings,{other:'keep',tmdbSynthetic:{enabled:true}});assert.equal(changes,0);
 await enableTmdb(x.ctx,{token:TOKEN},{transport});assert.equal(changes,1);
 await setTmdbRegion(x.ctx,'BE');await assert.rejects(setTmdbRegion(x.ctx,'ZZ'),code('invalid'));
 assert.deepEqual(x.settings,{other:'keep',tmdb:own});
 const state=await readTmdb(x.ctx);assert.deepEqual(state,{enabled:true,region:'BE'});
 await disableTmdb(x.ctx);assert.deepEqual(x.settings,{other:'keep'});assert.equal(changes,3);
 await setTmdbRegion(x.ctx,'BE');assert.deepEqual(x.settings,{other:'keep'});
});
test('a refusal for too many requests holds for the whole app, at most an hour',()=>{
 assert.equal(quotaLeft(),0);noteQuota(Date.now()+30000);assert.ok(quotaLeft()>29000);noteQuota(0);assert.ok(quotaLeft()>29000);
 noteQuota(Infinity);assert.ok(quotaLeft()<=60*60*1000);
});
test('P10 posters: fixed address, no token, only real raster content within the limit',async()=>{
 const signal=new AbortController().signal;let seen;
 const blob=await loadPoster('/fictional-aurora.png',{signal,transport:async(url,init)=>{seen={url,init};return transport(url,init);}});
 assert.equal(blob.type,'image/png');assert.equal(seen.url,'https://image.tmdb.org/t/p/w342/fictional-aurora.png');
 const {signal:used,...init}=seen.init;assert.ok(used);assert.deepEqual(init,{method:'GET',cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 const give=(body,status=200)=>async()=>new Response(body,{status,headers:{'Content-Type':'image/png'}}),load=(transport,path='/x.jpg')=>loadPoster(path,{signal,transport});
 for(const path of ['https://evil.invalid/x.jpg','/../x.jpg','/x.svg',null])await assert.rejects(load(give('x'),path),code('invalid'));
 await assert.rejects(load(give('<svg xmlns="http://www.w3.org/2000/svg"/>')),code('invalid'));
 await assert.rejects(load(give(new Uint8Array(2*1024*1024+1).fill(0xff))),code('invalid'));
 await assert.rejects(load(give('',404)),code('missing'));await assert.rejects(load(give('',429)),code('quota'));await assert.rejects(load(give('',500)),code('network'));
 await assert.rejects(load(async()=>{throw Error('synthetic');}),code('network'));
 const stop=new AbortController(),waiting=assert.rejects(loadPoster('/x.jpg',{signal:stop.signal,transport:(u,i)=>new Promise((_,no)=>i.signal.addEventListener('abort',()=>no(Error('late'))))}),code('aborted'));
 stop.abort();await waiting;
 const riff=new Uint8Array([0x52,0x49,0x46,0x46,0,0,0,0,0x57,0x45,0x42,0x50]);assert.equal(rasterType(riff),'image/webp');assert.equal(rasterType(new Uint8Array([0xff,0xd8,0xff,0xe0])),'image/jpeg');assert.equal(rasterType(new Uint8Array(0)),null);
});
test('pairing code of the pinned Core carries only the five GitHub fields',async()=>{
 const core=await readFile(new URL('../js/core/indexeddb-vault-session.js',import.meta.url),'utf8');
 const body=core.slice(core.indexOf('function createPairingCode('),core.indexOf('async function runSync('));
 assert.match(body,/\['owner','repo','branch','path','token'\]\.map\(k=>\[k,github\[k\]\]\)/);
 assert.match(body,/createPairing\(\{syncConfig,dataKey:core\.getDataKey\(\),context:storagePrefix,appUrl\}\)/);
});
