import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge} from '../js/data/foundation.js';
import {applyCommand} from '../js/domain/mutations.js';
import {equal} from '../js/history/causality.js';
import {COLLECTIONS} from '../js/data/schema.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {performanceFixture} from './performance-fixture.mjs';
import {encodePortable,decodePortable,parseStrictJson,planPortableImport,preparePortableImport,discardPortableImport,commitPortableImport,MAX_PORTABLE_BYTES,MAX_PORTABLE_RECORDS,PortableCapacityError} from '../js/data/portability.js';
const date='2026-04-15T10:00:00.000Z',now=Date.parse(date);
const bytes=s=>new TextEncoder().encode(s);
const encode=d=>bytes(encodePortable(d,{exportedAt:date}));
const fixture=(data=initialData(),i=0)=>({get data(){return data;},cmd(type,fields={},at=now){const r=applyCommand(data,{type,...fields},{now:at,makeIdentity:n=>({id:'30000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});data=r.data;return r.entityId;}});
const ordered=d=>Object.fromEntries(Object.entries(d).map(([k,v])=>[k,COLLECTIONS.includes(k)?[...v].sort((a,b)=>a.id.localeCompare(b.id)):v]));
function rich(){
 const s=fixture();s.cmd('initializeHistory');const service=s.cmd('addService',{name:'Fixture',region:'NL',subscription:true});
 const t=s.cmd('addTitle',{mediaType:'movie',title:'Film "é" 🎬'});s.cmd('editTitle',{titleId:t,notes:'Regel 1\nRegel 2 <script>',genres:['Drama']});
 const c=s.cmd('startCycle',{titleId:t}),w=s.cmd('recordWatch',{cycleId:c,serviceId:service,effectiveAt:'2026-01-03',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:80,durationSource:'estimate'});
 s.cmd('correctWatch',{recordId:w,durationMinutes:90,durationSource:'actual'});s.cmd('voidWatch',{recordId:w});s.cmd('setRating',{titleId:t,score:0});
 const series=s.cmd('addTitle',{mediaType:'series',title:'Serie'}),season=s.cmd('addSeason',{titleId:series,number:1,special:false}),ep=s.cmd('addEpisode',{seasonId:season,number:1}),round=s.cmd('startCycle',{titleId:series});s.cmd('recordWatch',{cycleId:round,episodeId:ep});s.cmd('removeTitle',{titleId:t});
 const collection=s.cmd('addCollection',{name:'Fixture lijst'});s.cmd('addCollectionMember',{titleId:series,collectionId:collection});
 return s.data;
}
test('lossless personal JSON roundtrip covers all collections, Unicode, zero rating and void',()=>{
 const d=rich(),before=structuredClone(d),result=decodePortable(encode(d));
 assert.equal(result.exportedAt,date);assert.deepEqual(result.payload,d);assert.deepEqual(d,before);
 const p=planPortableImport(initialData(),result.payload);assert.ok(equal(ordered(p.data),ordered(d)));assert.ok(validateVaultPayload(p.data));assert.equal(p.unchanged,false);
 const again=planPortableImport(p.data,result.payload);assert.equal(again.unchanged,true);assert.ok(again.counts.every(c=>c.added===0&&c.changed===0));
});
test('portable file excludes live sync ledger and cannot bring one into destination',()=>{
 const d=rich(),id='30000000-0000-4000-8000-999999999999';
 d.__pwaSync={version:1,devices:{[id]:{createdAt:now,lastSeenAt:now,acknowledged:{}}},deletions:{}};
 assert.ok(validateVaultPayload(d));
 const source=decodePortable(encode(d)).payload;assert.equal(Object.hasOwn(source,'__pwaSync'),false);
 const p=planPortableImport(d,source);assert.deepEqual(p.data.__pwaSync,d.__pwaSync);assert.equal(p.unchanged,true);
 const x=JSON.parse(encodePortable(d,{exportedAt:date}));x.payload.__pwaSync=d.__pwaSync;
 assert.throws(()=>decodePortable(bytes(JSON.stringify(x))),/Synchronisatiegegevens/);
});
test('strict JSON refuses duplicate decoded keys, malformed UTF-8, future format, foreign data and unrecognized fields',()=>{
 assert.deepEqual(parseStrictJson(' {"a":[1, true, null, {"é":"x"}]} '),{a:[1,true,null,{'é':'x'}]});
 for(const s of ['{"a":1,"a":2}','{"a":1,"\\u0061":2}','{"x":[1,]}','{"x":01}','{"x":true}false','{"x":"\\uZZZZ"}'])assert.throws(()=>parseStrictJson(s));
 assert.throws(()=>parseStrictJson('['.repeat(34)+'0'+']'.repeat(34)),/diep/);
 assert.throws(()=>decodePortable(new Uint8Array([0xc3,0x28])),/UTF-8/);
 assert.throws(()=>decodePortable(new Uint8Array(MAX_PORTABLE_BYTES+1)),/groot/);
 const root=JSON.parse(encodePortable(rich(),{exportedAt:date}));
 for(const mutate of [x=>x.formatVersion=2,x=>x.payload.schema=2,x=>x.payload.appId='other',x=>x.token='private',x=>x.payload.cache={},x=>x.payload.events[0].payload.extra='secret',x=>x.payload.watchRecords[0].durationMinutes=1]){
  const x=structuredClone(root);mutate(x);assert.throws(()=>decodePortable(bytes(JSON.stringify(x))));
 }
 assert.throws(()=>decodePortable(bytes(JSON.stringify(root.payload))));
});
test('closed license gate refuses external IDs instead of silently stripping them',()=>{
 const s=fixture();s.cmd('addTitle',{mediaType:'movie',title:'Fixture',externalIds:[{provider:'tmdb',value:'42'}]});
 assert.ok(validateVaultPayload(s.data));assert.throws(()=>encode(s.data),/Externe ID/);
 const x=JSON.parse(encodePortable(initialData(),{exportedAt:date}));x.payload=s.data;
 assert.throws(()=>decodePortable(bytes(JSON.stringify(x))),/Externe ID/);
});
test('older import retains newer immutable events, logical deletion and unknown dates; distinct names do not merge',()=>{
 const s=fixture();s.cmd('initializeHistory');const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),cycle=s.cmd('startCycle',{titleId:t});s.cmd('recordWatch',{cycleId:cycle});const old=structuredClone(s.data);
 s.cmd('removeTitle',{titleId:t},now+1000);
 const p=planPortableImport(s.data,old);assert.equal(p.unchanged,true);assert.ok(equal(ordered(p.data),ordered(s.data)));assert.equal(p.data.watchRecords[0].effectiveAt,null);
 const other=fixture(old,1000);other.cmd('addTitle',{mediaType:'movie',title:' film '},now+2000);
 const q=planPortableImport(s.data,other.data);assert.equal(q.possibleDuplicateTitles.length,1);assert.equal(q.data.mediaTitles.length,2);
 for(const e of s.data.events)assert.ok(equal(q.data.events.find(x=>x.id===e.id),e));
});
test('valid divergent status creates explicit conflict; incompatible same UUID is refused',()=>{
 const s=fixture();s.cmd('initializeHistory');const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'});const a=fixture(s.data,100),b=fixture(s.data,200);
 a.cmd('setStatus',{titleId:t,status:'watched'},now+1000);b.cmd('setStatus',{titleId:t,status:'paused'},now+2000);
 const p=planPortableImport(a.data,b.data);assert.equal(p.openConflicts,1);assert.ok(validateVaultPayload(p.data));
 const other=fixture();other.cmd('initializeHistory');other.cmd('addTitle',{mediaType:'series',title:'Andere identiteit'});
 assert.throws(()=>planPortableImport(s.data,other.data),/Samenvoegen geweigerd/);
});
function mock(data){let calls=0,pending=false,queued=null;const ctx={get data(){return structuredClone(data);},getStorageStatus:()=>({pending}),update:async fn=>{calls++;if(queued)await queued();data=fn(structuredClone(data));}};return {ctx,get calls(){return calls;},set data(v){data=v;},set pending(v){pending=v;},set queued(v){queued=v;}};}
test('preview is read-only and detached; commit uses one serialized update and cannot be replayed',async()=>{
 const source=rich(),m=mock(initialData()),before=m.ctx.data,p=preparePortableImport(m.ctx.data,encode(source));
 assert.deepEqual(m.ctx.data,before);assert.equal(m.calls,0);p.counts[0].added=999;
 assert.deepEqual(await commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),{changed:true});assert.equal(m.calls,1);assert.ok(equal(ordered(m.ctx.data),ordered(source)));
 await assert.rejects(commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),/verlopen/);
 const noop=preparePortableImport(m.ctx.data,encode(source));assert.equal(noop.unchanged,true);assert.deepEqual(await commitPortableImport(m.ctx,noop.handle,{isCurrent:()=>true}),{changed:false});assert.equal(m.calls,1);
});
test('discard, stale preview, pending storage and session change inside queue prevent writes',async()=>{
 const source=rich(),m=mock(initialData());let p=preparePortableImport(m.ctx.data,encode(source));discardPortableImport(p.handle);
 await assert.rejects(commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),/verlopen/);assert.equal(m.calls,0);
 p=preparePortableImport(m.ctx.data,encode(source));m.pending=true;
 await assert.rejects(commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),/opslagfout/);m.pending=false;assert.equal(m.calls,0);
 p=preparePortableImport(m.ctx.data,encode(source));const s=fixture();s.cmd('addTitle',{mediaType:'movie',title:'Other'});m.data=s.data;
 await assert.rejects(commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),/gewijzigd/);assert.equal(m.calls,0);
 m.data=initialData();p=preparePortableImport(m.ctx.data,encode(source));let active=true;m.queued=async()=>{active=false;};
 await assert.rejects(commitPortableImport(m.ctx,p.handle,{isCurrent:()=>active}),/niet meer actueel/);assert.deepEqual(m.ctx.data,initialData());
});
test('a failed persistence is not reported as a successful import and preview is single-use',async()=>{
 const d=initialData(),p=preparePortableImport(d,encode(rich()));const ctx={data:d,getStorageStatus:()=>({pending:false}),update:async fn=>{assert.ok(validateVaultPayload(fn(d)));throw Error('Storage write failed');}};
 await assert.rejects(commitPortableImport(ctx,p.handle,{isCurrent:()=>true}),/Storage write failed/);
 await assert.rejects(commitPortableImport(ctx,p.handle,{isCurrent:()=>true}),/verlopen/);assert.deepEqual(ctx.data,initialData());
});

test('personal portability exact record bound is symmetric, oversize fails without mutation or partial output',()=>{
 const count=d=>COLLECTIONS.reduce((n,k)=>n+d[k].length,0);
 const max=performanceFixture([1000,1000,10750]),over=performanceFixture([1000,1001,10751]);
 assert.equal(count(max),MAX_PORTABLE_RECORDS);assert.equal(count(over),MAX_PORTABLE_RECORDS+1);
 assert.ok(validateVaultPayload(max));assert.ok(validateVaultPayload(over));
 const encoded=encode(max);assert.ok(encoded.byteLength<=MAX_PORTABLE_BYTES);
 assert.deepEqual(decodePortable(encoded).payload,max);
 const before=structuredClone(over);
 const records=e=>e instanceof PortableCapacityError&&e.limit==='records';
 assert.throws(()=>encode(over),records);
 const root=JSON.parse(new TextDecoder().decode(encoded));root.payload=over;
 const tooMany=bytes(JSON.stringify(root));assert.ok(tooMany.byteLength<=MAX_PORTABLE_BYTES);
 assert.throws(()=>decodePortable(tooMany),records);
 assert.throws(()=>preparePortableImport(initialData(),tooMany),records);
 assert.throws(()=>planPortableImport(over,initialData()),records);
 assert.deepEqual(over,before);
 assert.throws(()=>decodePortable(new Uint8Array(MAX_PORTABLE_BYTES+1)),e=>e instanceof PortableCapacityError&&e.limit==='bytes');
});
test('a renewed device ledger does not outdate a preview; the live ledger is kept, new records still refuse',async()=>{
 const ledger=lastSeenAt=>({version:1,devices:{'50000000-0000-4000-8000-000000000001':{createdAt:1,lastSeenAt,acknowledged:{}}},deletions:{}});
 const at=n=>({...initialData(),__pwaSync:ledger(n)}),m=mock(at(1));
 let p=preparePortableImport(m.ctx.data,encode(rich()));m.data=at(2);
 assert.deepEqual(await commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),{changed:true});
 assert.deepEqual(m.ctx.data.__pwaSync,ledger(2));assert.ok(m.ctx.data.mediaTitles.length>0);
 m.data=initialData();p=preparePortableImport(m.ctx.data,encode(rich()));m.data=at(1);
 assert.deepEqual(await commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),{changed:true},'first sync adds the ledger');
 m.data=at(1);p=preparePortableImport(m.ctx.data,encode(rich()));const s=fixture();s.cmd('addTitle',{mediaType:'movie',title:'Other'});m.data={...s.data,__pwaSync:ledger(2)};
 await assert.rejects(commitPortableImport(m.ctx,p.handle,{isCurrent:()=>true}),/gewijzigd/);
});
