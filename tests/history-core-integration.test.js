import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,PayloadValidationError} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {encryptJSON,decryptJSON} from '../js/core/crypto.js';
import {APP} from '../js/config.js';
import {initialData,migrate,merge} from '../js/data/foundation.js';
const pw='synthetic films history integration password';
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),snapshot:()=>JSON.stringify([...m])}};
const sample=events=>({schema:1,appId:'synthetic-films-history',events:events.map(([id,value])=>({id,value,updatedAt:1}))});
const valid=d=>d?.schema===1&&d.appId==='synthetic-films-history'&&Array.isArray(d.events)&&new Set(d.events.map(e=>e.id)).size===d.events.length&&d.events.every(e=>typeof e.id==='string'&&typeof e.value==='string');
function union(a,b){
  const events=new Map();
  for(const e of [...a.events,...b.events]){
    if(events.has(e.id)&&JSON.stringify(events.get(e.id))!==JSON.stringify(e))throw Error('event identity conflict');
    events.set(e.id,e);
  }
  return {...a,events:[...events.values()].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0)};
}
const ids=d=>d.events.map(e=>e.id);
const create=(name,hook=union)=>{const storage=memory();return {storage,v:createVault({storage,storagePrefix:name,kdfIterations:100000,validatePayload:valid,reconcilePayload:hook})}};
async function clean(v){const p=v.planValidatedSync({remoteData:null,remoteSha:null,merge:union,migrate:d=>d,expectedRevision:v.getRevision()});assert.equal(await v.commitValidatedSync(p,null,null),true);await v.flush();v.markSynced('old',v.getRevision());assert.equal(v.getSyncMeta().dirty,false);}
async function sync(v,remote){
 const oldFetch=globalThis.fetch;let puts=0,uploaded;
 const env={...v.getEnvelope(),payload:await encryptJSON(remote,v.getDataKey())};
 globalThis.fetch=async(_url,init)=>{if(init.method==='PUT'){puts++;uploaded=JSON.parse(Buffer.from(JSON.parse(init.body).content,'base64').toString());return Response.json({content:{sha:'new'}});}return Response.json({sha:'incoming',encoding:'base64',content:Buffer.from(JSON.stringify(env)).toString('base64')});};
 try{const result=await createSync({vault:v,appName:'synthetic'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'history.json',token:'synthetic'},merge:union,migrate:d=>d,schemaVersion:1});return {result,puts,uploaded};}
 catch(error){assert.equal(puts,0);throw error;}finally{globalThis.fetch=oldFetch;}
}
test('official Core opt-in is active for actual empty app foundation',async()=>{
 const v=createVault({storage:memory(),storagePrefix:'films-integration-foundation',kdfIterations:100000,validatePayload:APP.validatePayload,reconcilePayload:APP.reconcilePayload});
 try{await v.create(pw,initialData());await v.restoreBackup(v.getEnvelope(),pw);assert.equal(APP.validatePayload(v.getData()),true);assert.deepEqual(migrate(v.getData()).appId,initialData().appId);await assert.rejects(v.adoptRemote(v.getEnvelope(),merge(initialData(),initialData()),'sha',{keepLocal:true}),/synchronisatieplan/);}
 finally{await v.dispose();}
});
test('synthetic integration: restore then force preserves local and remote events through encrypted PUT and reopen',async()=>{
 const calls=[];const {v}=create('films-integration-force',(a,b,c)=>{calls.push(c.operation);return union(a,b)});
 try{await v.create(pw,sample([['A','added']]));const backup=v.getEnvelope();await v.setData(sample([['A','added'],['B','watched']]));await v.restoreBackup(backup,pw);assert.deepEqual(ids(v.getData()),['A','B']);
 const r=await sync(v,sample([['A','added'],['C','rated']]));assert.equal(r.result,'restored');assert.equal(r.puts,1);assert.deepEqual(ids(await decryptJSON(r.uploaded.payload,v.getDataKey())),['A','B','C']);assert.deepEqual(calls,['restore','force']);v.lock();await v.unlockWithPassword(pw);assert.deepEqual(ids(v.getData()),['A','B','C']);}finally{await v.dispose();}
});
test('synthetic integration: clean download and dirty merge retain divergent events',async()=>{
 for(const dirty of [false,true]){const calls=[];const {v}=create('films-integration-download-'+dirty,(a,b,c)=>{calls.push(c.operation);return union(a,b)});try{await v.create(pw,sample([['A','added'],['B','watched']]));if(!dirty)await clean(v);const r=await sync(v,sample([['A','added'],['C','rated']]));assert.equal(r.result,dirty?'merged':'downloaded');assert.equal(r.puts,1);assert.deepEqual(ids(await decryptJSON(r.uploaded.payload,v.getDataKey())),['A','B','C']);assert.deepEqual(calls,dirty?[]:['download']);}finally{await v.dispose();}}
});
test('synthetic integration: conflicting event ID fails before write or remote PUT',async()=>{
 const {v,storage}=create('films-integration-conflict');try{await v.create(pw,sample([['A','added']]));await clean(v);const before=storage.snapshot(),rev=v.getRevision();await assert.rejects(sync(v,sample([['A','different']])),PayloadValidationError);assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);assert.deepEqual(ids(v.getData()),['A']);}finally{await v.dispose();}
});
