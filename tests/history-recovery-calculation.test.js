import test from 'node:test';
import assert from 'node:assert/strict';
import {APP} from '../js/config.js';
import {applyCommand} from '../js/domain/mutations.js';
import {initialData,migrate,merge,validatePayload} from '../js/data/foundation.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {mergeRecovery} from '../js/data/recovery.js';
import {auditHistory,backlogAt} from '../js/history/projections.js';
import {createVault,PayloadValidationError} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {encryptJSON,decryptJSON} from '../js/core/crypto.js';
const at=Date.parse('2026-01-01T10:00:00.000Z'),pw='synthetic films recovery password',nextPw='synthetic changed password';
function session(snapshot=initialData(),start=0){let data=structuredClone(snapshot),i=start;return {get data(){return data},cmd(type,fields={},seconds=0){const r=applyCommand(data,{type,...fields},{now:at+seconds*1000,makeIdentity:n=>({id:'00000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});data=r.data;assert.equal(validateVaultPayload(data),true);return r.entityId;}};}
function base(){const s=session();s.cmd('initializeHistory');const titleId=s.cmd('addTitle',{mediaType:'movie',title:'Fixture'},1),cycleId=s.cmd('startCycle',{titleId},2);return {data:s.data,titleId,cycleId};}
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),snapshot:()=>JSON.stringify([...m])}};
function vault(name,storage=memory(),hook=APP.reconcilePayload){return createVault({storage,storagePrefix:name,kdfIterations:100000,validatePayload:APP.validatePayload,reconcilePayload:hook,restoreMode:APP.restoreMode});}
// The isolated hook is retained as a calculation-level control.
const fixtureHook=(a,b,c)=>c.operation==='restore'?mergeRecovery(a,b):APP.reconcilePayload(a,b,c);
test('D12 old backup retains all newer events and does not invent a checkpoint',()=>{
 const {data,titleId,cycleId}=base(),s=session(data,100);s.cmd('recordWatch',{cycleId,durationMinutes:90,durationSource:'actual'},3);s.cmd('setStatus',{titleId,status:'watched'},4);
 const before=structuredClone(s.data),backup=structuredClone(data),r=mergeRecovery(s.data,data);
 assert.equal(r.events.length,s.data.events.length);assert.equal(r.mediaTitles[0].status,'watched');assert.equal(r.watchRecords.length,1);assert.deepEqual(r,mergeRecovery(data,s.data));assert.deepEqual(r,mergeRecovery(r,r));assert.equal(r.historyCheckpoints.length,1);assert.deepEqual(s.data,before);assert.deepEqual(data,backup);
});
test('D12 independent historical backup branches retain both sides and explicit status conflict',()=>{
 const {data,titleId}=base(),a=session(data,100),b=session(data,200);a.cmd('setStatus',{titleId,status:'paused'},3);b.cmd('setStatus',{titleId,status:'watched'},4);const r=mergeRecovery(a.data,b.data);assert.equal(r.events.length,5);assert.equal(r.historyConflicts.length,1);assert.equal(r.historyConflicts[0].kind,'status');assert.equal(auditHistory(r).valid,true);assert.equal(backlogAt(r,new Date(at+4000).toISOString()).counts,null);
});
test('D12 recovery retains explicit unknown coverage rather than fabricating a baseline',()=>{
 const {data}=base(),s=session(data,100);s.cmd('markHistoryGap',{},3);const r=mergeRecovery(data,s.data);assert.equal(r.historyCheckpoints.length,2);assert.equal(backlogAt(r,new Date(at+4000).toISOString()).reason,'historyGap');
});
test('D12 invalid history, divergent event identity and incompatible records rejected',()=>{
 const {data,titleId}=base(),a=session(data,100),b=session(data,200);a.cmd('setPriority',{titleId,priority:1},3);b.cmd('setPriority',{titleId,priority:2},4);assert.throws(()=>mergeRecovery(a.data,b.data),/concurrentField/);const forged=structuredClone(data);forged.mediaTitles[0].status='watched';assert.equal(validatePayload(forged),true);assert.throws(()=>mergeRecovery(data,forged));const changed=structuredClone(a.data);changed.events.at(-1).payload.priority=2;changed.mediaTitles[0].priority=2;assert.equal(validateVaultPayload(changed),true);assert.throws(()=>mergeRecovery(a.data,changed),/immutableIdentity/);
});
test('D12 isolated Core restore of older encrypted snapshot retains data through reopen',async()=>{
 const {data,titleId,cycleId}=base(),v=vault('films-d12-same-key',memory(),fixtureHook);try{await v.create(pw,data);const old=v.getEnvelope(),s=session(data,100);s.cmd('recordWatch',{cycleId},3);s.cmd('setStatus',{titleId,status:'watched'},4);await v.setData(s.data);await v.restoreBackup(old,pw);v.lock();await v.unlockWithPassword(pw);assert.equal(v.getData().events.length,s.data.events.length);assert.equal(v.getData().mediaTitles[0].status,'watched');assert.equal(v.getData().watchRecords.length,1);assert.equal(validateVaultPayload(v.getData()),true);}finally{await v.dispose();}
});
test('D12 live app merges older backup without losing new history',async()=>{
 const {data,titleId}=base(),storage=memory(),v=vault('films-d12-gated',storage);try{await v.create(pw,data);const old=v.getEnvelope(),s=session(data,100);s.cmd('setStatus',{titleId,status:'watched'},3);await v.setData(s.data);await v.restoreBackup(old,pw);assert.equal(v.getData().mediaTitles[0].status,'watched');assert.equal(v.getData().events.length,s.data.events.length);}finally{await v.dispose();}
});
test('Core 1.8.0 actual APP: older same-key backup preserves current password',async()=>{
 const {data}=base(),v=vault('films-d12-password');try{await v.create(pw,data);const old=v.getEnvelope();await v.changePassword(pw,nextPw);const r=await v.restoreBackup(old,pw);assert.equal(r.sameKey,true);v.lock();await assert.rejects(v.unlockWithPassword(pw));await v.unlockWithPassword(nextPw);assert.equal(validateVaultPayload(v.getData()),true);}finally{await v.dispose();}
});
test('Core 1.8.0 actual APP: independent backup key retains active key and sync preserves remote-only events',async()=>{
 const {data,titleId}=base(),a=session(data,100),b=session(data,200);a.cmd('setPriority',{titleId,priority:1},3);b.cmd('setStatus',{titleId,status:'watched'},4);
 const v=vault('films-d12-current'),backup=vault('films-d12-other');const oldFetch=globalThis.fetch;
 try{await v.create(pw,a.data);await backup.create(nextPw,b.data);const remoteBranch=session(data,300);remoteBranch.cmd('setRating',{titleId,score:8},5);const remote={...v.getEnvelope(),payload:await encryptJSON(remoteBranch.data,v.getDataKey())};const wrapping=v.getEnvelope().wrappedKey;const r=await v.restoreBackup(backup.getEnvelope(),nextPw);assert.equal(r.sameKey,false);assert.equal(v.getData().mediaTitles[0].priority,1);assert.equal(v.getData().mediaTitles[0].status,'watched');let puts=0,uploaded;globalThis.fetch=async(_url,init)=>{if(init.method==='PUT'){puts++;uploaded=JSON.parse(Buffer.from(JSON.parse(init.body).content,'base64').toString());return Response.json({content:{sha:'new'}});}return Response.json({sha:'remote',encoding:'base64',content:Buffer.from(JSON.stringify(remote)).toString('base64')});};assert.equal(await createSync({vault:v,appName:'fixture'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge,migrate,schemaVersion:1}),'restored');assert.equal(puts,1);assert.deepEqual(uploaded.wrappedKey,wrapping);assert.equal((await decryptJSON(uploaded.payload,v.getDataKey())).ratings[0].score,8);v.lock();await assert.rejects(v.unlockWithPassword(nextPw));await v.unlockWithPassword(pw);assert.equal(v.getData().events.length,6);}finally{globalThis.fetch=oldFetch;await v.dispose();await backup.dispose();}
});
