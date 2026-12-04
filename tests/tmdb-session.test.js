import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {openSyntheticTmdbSession} from '../js/provider/tmdb-session.js';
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
 const app=await readFile(new URL('../js/app.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.doesNotMatch(app,/tmdb-session|openSyntheticTmdbSession/);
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
