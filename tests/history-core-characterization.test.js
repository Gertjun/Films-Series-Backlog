// Compatibility characterization of the non-opt-in Core behavior.
// Original v1.6.0 risk is preserved as the legacy behavior in v1.7.0.
// These tests are NOT acceptance tests for safe history recovery.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVault } from '../js/core/vault-factory.js';
const password='synthetic history characterization password';
const eventA={id:'event-a',kind:'titleAdded',recordedAt:1000,parentEventIds:[]};
const eventB={id:'event-b',kind:'statusChanged',recordedAt:2000,parentEventIds:['event-a']};
const snapshot=events=>({schema:1,appId:'synthetic-history-probe',events:structuredClone(events)});
const older=()=>snapshot([eventA]);
const newer=()=>snapshot([eventA,eventB]);
const validator=d=>d?.schema===1 && d.appId==='synthetic-history-probe' && Array.isArray(d.events) && d.events.every(e=>typeof e.id==='string' && Array.isArray(e.parentEventIds));
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const make=prefix=>createVault({storage:memory(),storagePrefix:prefix,kdfIterations:100000,validatePayload:validator});
function merger(){let calls=0;return {get calls(){return calls},merge(a,b){calls++;return snapshot([...new Map([...a.events,...b.events].map(e=>[e.id,e])).values()]);}}}
const ids=d=>d.events.map(e=>e.id);
const migrate=d=>structuredClone(d);
function plan(v,remote,merge,sha='remote-new'){return v.planValidatedSync({remoteData:remote,remoteSha:sha,merge,migrate,expectedRevision:v.getRevision()});}
async function clean(v){
  const registration=plan(v,null,()=>{throw Error('unexpected merge')},null);
  assert.equal(await v.commitValidatedSync(registration,null,null),true);
  await v.flush();
  v.markSynced('remote-old',v.getRevision());
  assert.equal(v.getSyncMeta().dirty,false);
}
test('legacy characterization: restore replaces a valid history with an older valid history',async()=>{
  const v=make('history-probe-restore');
  try{
    await v.create(password,older()); await v.flush();
    const backup=structuredClone(v.getEnvelope());
    await v.setData(newer()); await v.flush();
    assert.deepEqual(ids(v.getData()),['event-a','event-b']);
    await v.restoreBackup(backup,password); await v.flush();
    assert.deepEqual(ids(v.getData()),['event-a']);
    assert.equal(v.getSyncMeta().force,true);
    v.lock(); await v.unlockWithPassword(password);
    assert.deepEqual(ids(v.getData()),['event-a']);
  }finally{await v.dispose()}
});
test('legacy characterization: force sync plan drops remote-only history without calling app merge',async()=>{
  const v=make('history-probe-force');
  try{
    await v.create(password,older());await v.flush();
    v.updateSyncMeta({force:true,dirty:true});
    const m=merger(),p=plan(v,newer(),m.merge);
    assert.equal(p.outcome,'restored');
    assert.equal(m.calls,0);
    assert.deepEqual(ids(p.next),['event-a']);
    assert.deepEqual(ids(v.getData()),['event-a']); // plan itself is non-mutating
  }finally{await v.dispose()}
});
test('legacy characterization: clean download plan drops local-only history without calling app merge',async()=>{
  const v=make('history-probe-clean');
  try{
    await v.create(password,newer());await v.flush();await clean(v);
    const m=merger(),p=plan(v,older(),m.merge);
    assert.equal(p.outcome,'downloaded');
    assert.equal(m.calls,0);
    assert.deepEqual(ids(p.next),['event-a']);
    assert.deepEqual(ids(v.getData()),['event-a','event-b']);
  }finally{await v.dispose()}
});
test('control: dirty merge invokes app merge and retains both events',async()=>{
  const v=make('history-probe-dirty');
  try{
    await v.create(password,newer());await v.flush();
    const m=merger(),p=plan(v,older(),m.merge);
    assert.equal(p.outcome,'merged');
    assert.equal(m.calls,1);
    assert.deepEqual(ids(p.next),['event-a','event-b']);
  }finally{await v.dispose()}
});
