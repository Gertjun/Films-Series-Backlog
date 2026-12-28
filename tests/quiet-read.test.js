import test from 'node:test';
import assert from 'node:assert/strict';
import {readQuietly,quietData,countWrite} from '../js/data/quiet-read.js';
import {openTmdbSession,onProviderChange,disableTmdb} from '../js/provider/tmdb-session.js';
// Behaves like Core: data is refused while a settings read or a write runs.
function core(settings={}){
 const x={data:{titles:['a']},busy:false,reads:0,release:null,controller:new AbortController()};
 const refused=()=>Object.assign(new Error('bezig'),{code:'BUSY'});
 x.ctx={get data(){if(x.controller.signal.aborted)throw Object.assign(new Error('dicht'),{code:'SESSION_REQUIRED'});if(x.busy)throw refused();return structuredClone(x.data);},
  getExternalRequestSignal:()=>x.controller.signal,
  getAppDeviceSettings:()=>{x.reads++;x.busy=true;return new Promise(done=>{x.release=()=>{x.busy=false;x.release=null;done(settings);};});},
  updateAppDeviceSettings:async()=>{}};
 x.screen=Object.create(x.ctx,{data:quietData(x.ctx)});return x;
}
const until=async ready=>{while(!ready())await new Promise(r=>setTimeout(r,5));};
test('screens keep reading while the settings are read; nobody can change the copy',async()=>{
 const x=core({one:1}),read=readQuietly(x.ctx,()=>x.ctx.getAppDeviceSettings());await until(()=>x.release);
 assert.throws(()=>x.ctx.data,{code:'BUSY'});
 x.screen.data.titles.push('b');assert.deepEqual(x.screen.data,{titles:['a']});
 x.release();assert.deepEqual(await read,{one:1});
 x.busy=true;assert.throws(()=>x.screen.data,{code:'BUSY'},'a write is still refused, never answered with an old copy');
});
test('the read waits for a write, so the copy is never older than that write',async()=>{
 const x=core();let finish;
 const write=countWrite(()=>new Promise(r=>{finish=r;})),read=readQuietly(x.ctx,()=>x.ctx.getAppDeviceSettings());
 await new Promise(r=>setTimeout(r,120));assert.equal(x.reads,0);
 x.data.titles=['new'];finish();await write;await until(()=>x.release);assert.deepEqual(x.screen.data,{titles:['new']});x.release();await read;
});
test('locking or another window: no copy, and no read that still had to start',async()=>{
 const x=core(),read=readQuietly(x.ctx,()=>x.ctx.getAppDeviceSettings());await until(()=>x.release);
 x.controller.abort();assert.throws(()=>x.screen.data,{code:'SESSION_REQUIRED'});x.release();await read;
 const y=core(),late=assert.rejects(readQuietly(y.ctx,()=>y.ctx.getAppDeviceSettings()),{code:'ABORTED'});y.controller.abort();await late;assert.equal(y.reads,0);
});
test('while TMDB is off the settings are read once, and again after a change',async()=>{
 const x=core();onProviderChange(()=>{});
 const open=()=>assert.rejects(openTmdbSession(x.ctx),{code:'disabled'});
 const first=open();await until(()=>x.release);x.release();await first;await open();assert.equal(x.reads,1);
 await disableTmdb(x.ctx);const again=open();await until(()=>x.release);x.release();await again;assert.equal(x.reads,2);
});
