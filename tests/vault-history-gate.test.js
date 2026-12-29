import test from 'node:test';
import assert from 'node:assert/strict';
import {APP} from '../js/config.js';
import {applyCommand} from '../js/domain/mutations.js';
import {initialData,migrate,merge,validatePayload,reconcilePayload} from '../js/data/foundation.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {auditHistory} from '../js/history/projections.js';
import {createVault,PayloadValidationError} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {encryptJSON,decryptJSON} from '../js/core/crypto.js';
import {performanceFixture,remoteFixture} from './performance-fixture.mjs';
import {equal} from '../js/history/causality.js';
const at=Date.parse('2026-01-01T10:00:00.000Z'),pw='synthetic films history gate password';
function session(snapshot=initialData(),start=0){let data=structuredClone(snapshot),i=start;return {get data(){return data},cmd(type,fields={},seconds=0){const r=applyCommand(data,{type,...fields},{now:at+seconds*1000,makeIdentity:n=>({id:'00000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});data=r.data;assert.equal(validateVaultPayload(data),true);return r.entityId;}};}
function base(){const s=session();s.cmd('initializeHistory');const titleId=s.cmd('addTitle',{mediaType:'movie',title:'Fixture'},1),cycleId=s.cmd('startCycle',{titleId},2);return {data:s.data,titleId,cycleId};}
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),snapshot:()=>JSON.stringify([...m])}};
function vault(storage,name,validator=APP.validatePayload,hook=APP.reconcilePayload){return createVault({storage,storagePrefix:name,kdfIterations:100000,validatePayload:validator,reconcilePayload:hook,restoreMode:APP.restoreMode});}
async function mockSync(v,remote){const old=globalThis.fetch;let puts=0,uploaded;const env={...v.getEnvelope(),payload:await encryptJSON(remote,v.getDataKey())};globalThis.fetch=async(_url,init)=>{if(init.method==='PUT'){puts++;uploaded=JSON.parse(Buffer.from(JSON.parse(init.body).content,'base64').toString());return Response.json({content:{sha:'new'}});}return Response.json({sha:'incoming',encoding:'base64',content:Buffer.from(JSON.stringify(env)).toString('base64')});};try{const result=await createSync({vault:v,appName:'fixture'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge,migrate,schemaVersion:1});return {result,puts,uploaded};}catch(e){assert.equal(puts,0);throw e;}finally{globalThis.fetch=old;}}
test('real APP rejects structural-only state mutation and checkpoint tampering',async()=>{
 const {data}=base(),storage=memory(),v=vault(storage,'films-gate-write');try{await v.create(pw,data);for(const mutate of [d=>d.mediaTitles[0].status='watched',d=>d.historyCheckpoints[0].coverage='unknown']){const d=structuredClone(data);mutate(d);assert.equal(validatePayload(d),true);assert.equal(APP.validatePayload(d),false);const before=storage.snapshot(),rev=v.getRevision();await assert.rejects(v.setData(d),PayloadValidationError);assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);}}finally{await v.dispose();}
});
test('real APP rejects invalid existing encrypted vault without opening writable session',async()=>{
 const {data}=base(),bad=structuredClone(data);bad.mediaTitles[0].status='watched';const storage=memory(),old=vault(storage,'films-gate-unlock',validatePayload,reconcilePayload);await old.create(pw,bad);await old.flush();const envelope=old.getEnvelope();await old.dispose();const v=vault(storage,'films-gate-unlock');try{const before=storage.snapshot();await assert.rejects(v.unlockWithPassword(pw),PayloadValidationError);assert.equal(v.isUnlocked(),false);assert.deepEqual(await v.exportInvalidLocalEnvelope(pw),envelope);assert.equal(storage.snapshot(),before);}finally{await v.dispose();}
});
test('real APP detects missing duplicate watch conflict evidence',()=>{
 const {data,cycleId}=base(),a=session(data,100),b=session(data,200);for(const s of [a,b])s.cmd('recordWatch',{cycleId,effectiveAt:'2026-01-02',datePrecision:'day',timeZone:'Europe/Amsterdam'},3);const x=merge(a.data,b.data);assert.equal(validateVaultPayload(x),true);x.historyConflicts=[];assert.equal(validatePayload(x),true);assert.equal(validateVaultPayload(x),false);
});
test('real APP rejects a watching event without causal cycle start',()=>{
 const {data,cycleId}=base(),s=session(data,100);s.cmd('recordWatch',{cycleId},3);const x=structuredClone(s.data),e=x.events.at(-1),origin=x.events.find(e=>e.kind==='titleAdded');e.parentEventIds=[origin.id];assert.equal(validatePayload(x),true);assert.equal(auditHistory(x).valid,false);assert.equal(APP.validatePayload(x),false);
});
test('real APP legacy foundation migration and old foundation client refusal',async()=>{
 const legacy={appId:'films-series-backlog',schema:1,stage:'foundation'},storage=memory(),oldValidator=x=>x?.appId===legacy.appId&&x.schema===1&&x.stage==='foundation'&&Object.keys(x).every(k=>['appId','schema','stage','__pwaSync'].includes(k));
 const old=createVault({storage,storagePrefix:'films-gate-migrate',kdfIterations:100000,validatePayload:oldValidator});await old.create(pw,legacy);await old.dispose();const next=vault(storage,'films-gate-migrate');await next.unlockWithPassword(pw);await next.setData(migrate(next.getData()));assert.equal(next.getData().stage,'domain');await next.dispose();const again=createVault({storage,storagePrefix:'films-gate-migrate',kdfIterations:100000,validatePayload:oldValidator});try{const before=storage.snapshot();await assert.rejects(again.unlockWithPassword(pw),PayloadValidationError);assert.equal(again.isUnlocked(),false);assert.equal(storage.snapshot(),before);}finally{await again.dispose();}
});
test('real APP older valid backup merges, invalid backup rejected before change',async()=>{
 const {data,titleId}=base(),storage=memory(),v=vault(storage,'films-gate-restore');try{await v.create(pw,data);const old=v.getEnvelope(),s=session(data,100);s.cmd('setStatus',{titleId,status:'watched'},3);await v.setData(s.data);const good=v.getEnvelope();await v.restoreBackup(old,pw);assert.equal(v.getData().mediaTitles[0].status,'watched');const before=storage.snapshot(),rev=v.getRevision();await assert.rejects(v.restoreBackup({...old,payload:{iv:'bad',data:'bad'}},pw));assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);await v.restoreBackup(good,pw);assert.equal(validateVaultPayload(v.getData()),true);v.lock();await v.unlockWithPassword(pw);assert.equal(v.getData().mediaTitles[0].status,'watched');}finally{await v.dispose();}
});
for(const op of ['dirty','download','force'])test('real APP '+op+' audited sync retains events and rejects forged remote',async()=>{
 const {data,titleId}=base(),a=session(data,100),b=session(data,200);a.cmd('setStatus',{titleId,status:'watched'},3);b.cmd('setPriority',{titleId,priority:3},4);const storage=memory(),v=vault(storage,'films-gate-'+op);try{await v.create(pw,a.data);if(op==='download'){const p=v.planValidatedSync({remoteData:null,remoteSha:null,merge,migrate,expectedRevision:v.getRevision()});assert.equal(await v.commitValidatedSync(p,null,null),true);await v.flush();v.markSynced('old',v.getRevision());}if(op==='force')v.updateSyncMeta({force:true,dirty:true});const bad=structuredClone(b.data);bad.mediaTitles[0].priority=4;const before=storage.snapshot(),rev=v.getRevision();await assert.rejects(mockSync(v,bad),PayloadValidationError);assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);const r=await mockSync(v,b.data);assert.equal(r.puts,1);const uploaded=await decryptJSON(r.uploaded.payload,v.getDataKey());assert.equal(validateVaultPayload(uploaded),true);assert.equal(uploaded.mediaTitles[0].status,'watched');assert.equal(uploaded.mediaTitles[0].priority,3);assert.equal(uploaded.events.length,5);v.lock();await v.unlockWithPassword(pw);assert.equal(validateVaultPayload(v.getData()),true);}finally{await v.dispose();}
});
test('real APP refuses tombstones and ledger attempts, no silent physical removal',()=>{
 const {data}=base();for(const d of [{...data,__pwaSync:{version:1,devices:{},deletions:{['events:'+data.events[0].id]:at}}},{...data,mediaTitles:[{...data.mediaTitles[0],deleted:true}]}])assert.equal(APP.validatePayload(d),false);
});

test('real pinned large-file Contents-to-Blob fallback fails closed then preserves all history',async()=>{
 const data=performanceFixture('small'),remote=remoteFixture(data),storage=memory(),v=vault(storage,'films-gate-blob-route'),old=globalThis.fetch;
 const sha='synthetic-incoming',nextSha='synthetic-new',requests=[];
 let mode='missing',uploaded=null;
 try{
  await v.create(pw,data);await v.flush();
  const env={...v.getEnvelope(),payload:await encryptJSON(remote,v.getDataKey())},raw=JSON.stringify(env),content=Buffer.from(raw).toString('base64');
  assert.ok(Buffer.byteLength(raw)>1024*1024);
  globalThis.fetch=async(url,init)=>{
   const path=new URL(url).pathname;requests.push([init.method,path]);
   if(init.method==='GET'&&path.endsWith('/contents/fixture.json'))return Response.json({sha,encoding:'none',content:'',size:Buffer.byteLength(raw)});
   if(init.method==='GET'&&path.endsWith('/git/blobs/'+sha)){
    if(mode==='missing')return new Response(null,{status:404});
    return Response.json({sha,encoding:'base64',content:mode==='invalid'?Buffer.from('not a vault').toString('base64'):content});
   }
   if(init.method==='PUT'&&path.endsWith('/contents/fixture.json')){
    assert.equal(mode,'valid');assert.equal(v.getPersistedRevision(),v.getRevision());
    const body=JSON.parse(init.body);assert.equal(body.sha,sha);
    uploaded=JSON.parse(Buffer.from(body.content,'base64').toString());
    assert.deepEqual(uploaded,JSON.parse(storage.getItem(v.KEYS.vault)));
    return Response.json({content:{sha:nextSha}});
   }
   throw Error('Unexpected synthetic request');
  };
  const sync=createSync({vault:v,appName:'fixture'}),opts={settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge,migrate,schemaVersion:1};
  const before=storage.snapshot(),rev=v.getRevision();
  for(const failure of ['missing','invalid']){
   mode=failure;requests.length=0;await assert.rejects(sync.syncNow(opts),/geen geldig kluisbestand/i);
   assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
   assert.deepEqual(requests.map(x=>x[0]),['GET','GET']);
  }
  mode='valid';requests.length=0;assert.equal(await sync.syncNow(opts),'merged');assert.deepEqual(requests.map(x=>x[0]),['GET','GET','PUT']);
  const plain=await decryptJSON(uploaded.payload,v.getDataKey());delete plain.__pwaSync;
  const expected=merge(data,remote);assert.ok(equal(plain,expected));assert.ok(auditHistory(plain).valid);
  v.lock();await v.unlockWithPassword(pw);const reopened=v.getData();delete reopened.__pwaSync;assert.ok(equal(reopened,expected));
 }finally{globalThis.fetch=old;await v.dispose();}
});

// Transport compatibility characterization only; no multipart codec or Core
// implementation is introduced. An intentionally unrecognized marker is not a
// valid/authenticated manifest. The existing pinned validated client must stop.
const futureTransportMarker={format:'PWA-CORE-MULTIPART-1',version:1,synthetic:true};
test('pinned validated sync refuses unknown multipart marker, even with matching remote SHA',async()=>{
 const {data}=base(),old=globalThis.fetch;
 try{
  for(const [label,meta] of [
   ['dirty',{sha:'previous',dirty:true,force:false}],
   ['clean',{sha:'previous',dirty:false,force:false}],
   ['force',{sha:'previous',dirty:true,force:true}],
   ['same-sha-clean',{sha:'marker',dirty:false,force:false}],
   ['same-sha-dirty',{sha:'marker',dirty:true,force:false}]
  ]){
   const storage=memory(),v=vault(storage,'films-marker-'+label);
   try{
    await v.create(pw,data);await v.flush();v.updateSyncMeta(meta);
    const before=storage.snapshot(),rev=v.getRevision(),previous=v.getData(),requests=[];
    globalThis.fetch=async(_url,init)=>{
     requests.push(init.method);
     assert.equal(init.method,'GET','unknown remote must never be overwritten');
     return Response.json({sha:'marker',encoding:'base64',content:Buffer.from(JSON.stringify(futureTransportMarker)).toString('base64')});
    };
    await assert.rejects(createSync({vault:v,appName:'fixture'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge,migrate,schemaVersion:1}),/geen geldig kluisbestand/i);
    assert.deepEqual(requests,['GET']);assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
    assert.deepEqual(v.getData(),previous);assert.equal(v.isUnlocked(),true);
   }finally{await v.dispose();}
  }
 }finally{globalThis.fetch=old;}
});
test('pinned setup and key import reject unknown transport marker without installation',async()=>{
 const source=vault(memory(),'films-marker-source');
 try{
  await source.create(pw,base().data);await source.flush();
  for(const route of ['password','key']){
   const storage=memory(),target=vault(storage,'films-marker-setup-'+route),before=storage.snapshot();
   try{
    if(route==='password')await assert.rejects(target.importEnvelope(futureTransportMarker,pw),/geen geldig kluisbestand/i);
    else await assert.rejects(target.importEnvelopeWithKey(futureTransportMarker,source.getDataKey()),/geen geldig kluisbestand/i);
    assert.equal(storage.snapshot(),before);assert.equal(target.isUnlocked(),false);
   }finally{await target.dispose();}
  }
 }finally{await source.dispose();}
});

// F01 negative characterization: this is not an acceptance pass for legacy
// compatibility. Demonstrate the existing no-validator path's limitations
// using only in-memory storage and a wholly synthetic fetch implementation.
test('F01 characterization: unvalidated legacy path prepares local sync state before refusing an unknown marker',async()=>{
 const old=globalThis.fetch,storage=memory(),v=createVault({storage,storagePrefix:'legacy-marker-negative',kdfIterations:100000}),requests=[];
 try{
  await v.create(pw,{items:[]});await v.flush();
  const before=storage.snapshot(),rev=v.getRevision();
  globalThis.fetch=async(_url,init)=>{
   requests.push(init.method);assert.equal(init.method,'GET');
   assert.ok(v.getRevision()>rev,'legacy prepareSyncData has already installed a new revision');
   return Response.json({sha:'marker',encoding:'base64',content:Buffer.from(JSON.stringify(futureTransportMarker)).toString('base64')});
  };
  await assert.rejects(createSync({vault:v,appName:'legacy fixture'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge:(a,b)=>a,schemaVersion:1}),/geen geldig kluisbestand/i);
  assert.deepEqual(requests,['GET']);assert.notEqual(storage.snapshot(),before);assert.ok(v.getRevision()>rev);assert.ok(v.getData().__pwaSync);assert.deepEqual(v.getData().items,[]);
 }finally{globalThis.fetch=old;await v.dispose();}
});
test('F01 characterization: unvalidated same-SHA dirty path can upload without opening an unknown marker',async()=>{
 const old=globalThis.fetch,storage=memory(),v=createVault({storage,storagePrefix:'legacy-marker-same-sha',kdfIterations:100000}),requests=[];
 let uploaded;
 try{
  await v.create(pw,{items:[]});await v.flush();
  // Deliberately injected metadata state, not a claim this SHA arises in the
  // ordinary legacy import flow. A raw/custom caller may supply it.
  v.updateSyncMeta({sha:'marker',dirty:true,force:false});
  globalThis.fetch=async(_url,init)=>{
   requests.push(init.method);
   if(init.method==='GET')return Response.json({sha:'marker',encoding:'base64',content:Buffer.from(JSON.stringify(futureTransportMarker)).toString('base64')});
   assert.equal(init.method,'PUT');const body=JSON.parse(init.body);assert.equal(body.sha,'marker');
   uploaded=JSON.parse(Buffer.from(body.content,'base64').toString('utf8'));
   return Response.json({content:{sha:'synthetic-replacement'}});
  };
  assert.equal(await createSync({vault:v,appName:'legacy fixture'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge:(a,b)=>a,schemaVersion:1}),'uploaded');
  assert.deepEqual(requests,['GET','PUT']);assert.notEqual(uploaded.format,futureTransportMarker.format);assert.deepEqual((await decryptJSON(uploaded.payload,v.getDataKey())).items,[]);
 }finally{globalThis.fetch=old;await v.dispose();}
});
