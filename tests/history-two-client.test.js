import test from 'node:test';
import assert from 'node:assert/strict';
import {APP} from '../js/config.js';
import {applyCommand} from '../js/domain/mutations.js';
import {initialData,merge,migrate} from '../js/data/foundation.js';
import {createVault} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {decryptJSON} from '../js/core/crypto.js';
const password='Synthetic two client password';
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const vault=(name,storage=memory())=>createVault({storage,storagePrefix:name,kdfIterations:100000,validatePayload:APP.validatePayload,reconcilePayload:APP.reconcilePayload,restoreMode:APP.restoreMode});
const appOnly=d=>{const x=structuredClone(d);delete x.__pwaSync;return x;};
const ids=d=>d.events.map(e=>e.id).sort();
test('two actual encrypted vault instances: offline branches, restore, alternating sync and logical deletion',async()=>{
 const a=vault('films-two-a'),b=vault('films-two-b');const fetchBefore=globalThis.fetch;let remote=null,sha=null,n=0,puts=0,offline=false;
 globalThis.fetch=async(_url,init)=>{
  if(offline)throw Error('synthetic offline');
  if(init.method==='PUT'){
   const body=JSON.parse(init.body);assert.equal(body.sha??null,sha);remote=JSON.parse(Buffer.from(body.content,'base64').toString());sha='sha-'+(++n);puts++;return Response.json({content:{sha}});
  }
  if(!remote)return new Response('not found',{status:404});
  return Response.json({sha,encoding:'base64',content:Buffer.from(JSON.stringify(remote)).toString('base64')});
 };
 const sync=v=>createSync({vault:v,appName:'fixture'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge,migrate,schemaVersion:1});
 try{
  let d=applyCommand(initialData(),{type:'initializeHistory'}).data;
  const title=applyCommand(d,{type:'addTitle',mediaType:'movie',title:'Synthetic'});d=title.data;const c=applyCommand(d,{type:'startCycle',titleId:title.entityId});d=c.data;
  await a.create(password,d);await sync(a);const old=structuredClone(remote);await b.importEnvelope(old,password);await sync(b);
  offline=true;
  const left=applyCommand(a.getData(),{type:'recordWatch',cycleId:c.entityId,durationMinutes:90,durationSource:'actual'}).data;
  const right=applyCommand(b.getData(),{type:'setPriority',titleId:title.entityId,priority:3}).data;
  await a.setData(left);await b.setData(right);const before=puts;
  await assert.rejects(sync(a));await assert.rejects(sync(b));assert.equal(puts,before);
  await a.restoreBackup(old,password);assert.equal(a.getData().watchRecords.length,1);
  offline=false;await sync(b);await sync(a);await sync(b);
  const x=appOnly(a.getData()),y=appOnly(b.getData());assert.deepEqual(x,y);assert.equal(x.mediaTitles[0].priority,3);assert.equal(x.watchRecords.length,1);assert.equal(x.events.length,5);
  await a.setData(applyCommand(a.getData(),{type:'removeTitle',titleId:title.entityId}).data);await sync(a);
  await b.restoreBackup(old,password);await sync(b);await sync(a);
  const final=a.getData();assert.notEqual(final.mediaTitles[0].removedAt,null);assert.equal(final.watchRecords.length,1);assert.equal(final.events.length,6);assert.deepEqual(ids(final),ids(b.getData()));
  const plain=await decryptJSON(remote.payload,a.getDataKey());assert.deepEqual(ids(plain),ids(final));assert.ok(APP.validatePayload(plain));
  a.lock();b.lock();await a.unlockWithPassword(password);await b.unlockWithPassword(password);assert.deepEqual(ids(a.getData()),ids(b.getData()));
 }finally{globalThis.fetch=fetchBefore;await a.dispose();await b.dispose();}
});
test('local reset retains independent vault and external backup; no claim of erasure',async()=>{
 const s=memory(),a=vault('films-reset-a',s),b=vault('films-reset-b',s);
 try{
  await a.create(password,initialData());await b.create(password,initialData());
  const backup=structuredClone(a.getEnvelope()),other=structuredClone(b.getEnvelope());await a.reset();
  assert.equal(a.hasVault(),false);assert.equal(b.hasVault(),true);assert.deepEqual(b.getEnvelope(),other);
  assert.equal(backup.format,'pwa-vault');
  await a.importEnvelope(backup,password);assert.ok(a.hasVault());assert.ok(APP.validatePayload(a.getData()));
 }finally{await a.dispose();await b.dispose();}
});
