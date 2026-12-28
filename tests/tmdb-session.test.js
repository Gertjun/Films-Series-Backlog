import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {openSyntheticTmdbSession,readSyntheticTmdb,enableSyntheticTmdb,setSyntheticRegion,disableSyntheticTmdb} from '../js/provider/tmdb-session.js';
const code=c=>e=>e?.name==='ProviderError'&&e.code===c;
const fixture={enabled:true,token:'synthetic-session-fixture',locale:'nl-NL',region:'BE'};
const transport=async()=>new Response(JSON.stringify({id:42,title:'Synthetic session movie'}),{headers:{'Content-Type':'application/json'}});
function context(settings={tmdbSynthetic:fixture}){
 const controller=new AbortController();
 return {controller,ctx:{getExternalRequestSignal:()=>controller.signal,getAppDeviceSettings:async()=>structuredClone(settings)}};
}
test('synthetic bridge requires opt-in, explicit fixture transport and Core D31',async()=>{
 const {ctx}=context();
 await assert.rejects(openSyntheticTmdbSession(ctx),code('disabled'));
 await assert.rejects(openSyntheticTmdbSession({}, {transport}),code('disabled'));
 for(const settings of [{},{tmdbSynthetic:{...fixture,enabled:false}},{tmdbSynthetic:{...fixture,token:'real.token.fixture'}}]){
  await assert.rejects(openSyntheticTmdbSession(context(settings).ctx,{transport}),code('disabled'));
 }
 // The screens may only open a session with the built-in fictional transport.
 for(const path of ['tmdb-lookup','tmdb-settings']){
  const screen=await readFile(new URL('../js/screens/'+path+'.js',import.meta.url),'utf8');
  const opened=screen.match(/openSyntheticTmdbSession\([^)]*\)/g);
  assert.deepEqual(opened,['openSyntheticTmdbSession(ctx,{transport:previewTransport})']);
 }
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/api\.themoviedb\.org|image\.tmdb\.org/);
});
test('synthetic bridge checks same signal before and after the secret read, including privacy and read failure',async()=>{
 const {ctx,controller}=context();
 let reads=0;ctx.getAppDeviceSettings=async()=>{reads++;return {tmdbSynthetic:fixture};};controller.abort();
 await assert.rejects(openSyntheticTmdbSession(ctx,{transport}),code('aborted'));assert.equal(reads,0);
 const y=context();let release;y.ctx.getAppDeviceSettings=()=>new Promise(r=>{release=r;});
 const result=openSyntheticTmdbSession(y.ctx,{transport});const settled=assert.rejects(result,code('aborted'));
 y.controller.abort();release({tmdbSynthetic:fixture});await settled;
 const z=context();z.ctx.getAppDeviceSettings=async()=>{z.ctx.getExternalRequestSignal=()=>new AbortController().signal;return {tmdbSynthetic:fixture};};
 await assert.rejects(openSyntheticTmdbSession(z.ctx,{transport}),code('aborted'));
 const bad=context();bad.ctx.getAppDeviceSettings=async()=>{throw Error('fixture secret error');};
 await assert.rejects(openSyntheticTmdbSession(bad.ctx,{transport}),e=>code('disabled')(e)&&!e.message.includes('fixture'));
});
test('synthetic bridge uses namespaced token only, abort closes adapter and clears cache',async()=>{
 const {ctx,controller}=context();
 const adapter=await openSyntheticTmdbSession(ctx,{transport:async(url,init)=>{
  assert.equal(init.headers.Authorization,'Bearer synthetic-session-fixture');assert.equal(new URL(url).searchParams.get('language'),'nl-NL');
  return transport(url,init);
 }});
 try{const x=await adapter.details('movie',42);assert.equal(x.synthetic,true);assert.equal(x.value.providerId,42);assert.equal(adapter.getStatus().cacheEntries,1);controller.abort();assert.equal(adapter.getStatus().closed,true);assert.equal(adapter.getStatus().cacheEntries,0);await assert.rejects(adapter.details('movie',42),code('aborted'));}
 finally{adapter.close();}
});
test('opt-in keeps other device settings, refuses a real token and removes its own key',async()=>{
 let settings={other:'keep'};
 const ctx={getAppDeviceSettings:async()=>structuredClone(settings),updateAppDeviceSettings:async change=>{settings=change(structuredClone(settings));}};
 assert.deepEqual(await readSyntheticTmdb(ctx),{enabled:false,region:'NL'});
 await setSyntheticRegion(ctx,'BE');assert.deepEqual(settings,{other:'keep'});
 for(const token of ['real.token.fixture','',null,'synthetic-'])await assert.rejects(enableSyntheticTmdb(ctx,{token}),code('disabled'));
 await assert.rejects(enableSyntheticTmdb(ctx,{token:'synthetic-a',region:'ZZ'}),code('disabled'));assert.deepEqual(settings,{other:'keep'});
 await enableSyntheticTmdb(ctx,{token:'synthetic-a'});await setSyntheticRegion(ctx,'BE');
 await assert.rejects(setSyntheticRegion(ctx,'ZZ'),code('invalid'));
 assert.deepEqual(settings,{other:'keep',tmdbSynthetic:{enabled:true,token:'synthetic-a',locale:'nl-NL',region:'BE'}});
 assert.deepEqual(await readSyntheticTmdb(ctx),{enabled:true,region:'BE'});
 await disableSyntheticTmdb(ctx);assert.deepEqual(settings,{other:'keep'});
});
test('pairing code of the pinned Core carries only the five GitHub fields',async()=>{
 const core=await readFile(new URL('../js/core/indexeddb-vault-session.js',import.meta.url),'utf8');
 const body=core.slice(core.indexOf('function createPairingCode('),core.indexOf('async function runSync('));
 assert.match(body,/\['owner','repo','branch','path','token'\]\.map\(k=>\[k,github\[k\]\]\)/);
 assert.match(body,/createPairing\(\{syncConfig,dataKey:core\.getDataKey\(\),context:storagePrefix,appUrl\}\)/);
});
