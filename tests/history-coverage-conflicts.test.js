import test from 'node:test';
import assert from 'node:assert/strict';
import {APP} from '../js/config.js';
import {initialData,merge,validatePayload} from '../js/data/foundation.js';
import {mergeRecovery} from '../js/data/recovery.js';
import {applyCommand} from '../js/domain/mutations.js';
import {auditHistory,backlogAt,viewingSummary} from '../js/history/projections.js';
import {createVault} from '../js/core/vault-factory.js';
const at=Date.parse('2026-01-01T10:00:00.000Z'),iso=n=>new Date(at+n*1000).toISOString();
function session(snapshot=initialData(),start=0){let data=structuredClone(snapshot),i=start;return {get data(){return data},cmd(type,fields={},seconds=0){const r=applyCommand(data,{type,...fields},{now:at+seconds*1000,makeIdentity:n=>({id:'00000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});assert.equal(APP.validatePayload(r.data),true,JSON.stringify(auditHistory(r.data)));data=r.data;return r.entityId;}};}
function base(){const s=session();s.cmd('initializeHistory');const titleId=s.cmd('addTitle',{mediaType:'movie',title:'Fixture'},1),cycleId=s.cmd('startCycle',{titleId},2);return {s,titleId,cycleId};}
function duplicate(){const {s,cycleId,titleId}=base(),a=session(s.data,100),b=session(s.data,200);for(const x of [a,b])x.cmd('recordWatch',{cycleId,effectiveAt:'2026-01-02',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:90,durationSource:'actual'},3);return {data:merge(a.data,b.data),a:a.data,b:b.data,titleId,cycleId};}
const totals=d=>viewingSummary(d,{from:'2026-01-01',to:'2026-12-31'}).totals;
test('explicit observed checkpoint resumes coverage only from new point, gap remains unknown',()=>{
 const {s,titleId}=base();s.cmd('markHistoryGap',{},3);s.cmd('setStatus',{titleId,status:'watched'},4);
 assert.throws(()=>s.cmd('reestablishCoverage',{confirm:false},5));assert.throws(()=>s.cmd('reestablishCoverage',{confirm:true},4));
 s.cmd('reestablishCoverage',{confirm:true},5);
 assert.equal(backlogAt(s.data,iso(2)).counts.backlog,1);assert.equal(backlogAt(s.data,iso(3)).counts,null);assert.equal(backlogAt(s.data,iso(4)).counts,null);assert.equal(backlogAt(s.data,iso(5)).counts.watched,1);
 s.cmd('setStatus',{titleId,status:'paused'},6);assert.equal(backlogAt(s.data,iso(6)).counts.paused,1);
 s.cmd('markHistoryGap',{},7);assert.equal(backlogAt(s.data,iso(7)).counts,null);s.cmd('reestablishCoverage',{confirm:true},8);assert.equal(backlogAt(s.data,iso(8)).counts.paused,1);
});
test('late older event invalidates observed checkpoint; a fresh observation can resume coverage',()=>{
 const {s,titleId}=base(),remote=session(s.data,100);s.cmd('markHistoryGap',{},3);s.cmd('reestablishCoverage',{confirm:true},5);remote.cmd('setPriority',{titleId,priority:3},4);
 const combined=mergeRecovery(s.data,remote.data);assert.equal(APP.validatePayload(combined),true);assert.equal(backlogAt(combined,iso(5)).reason,'checkpointIncomplete');const next=session(combined,200);next.cmd('reestablishCoverage',{confirm:true},6);assert.equal(backlogAt(next.data,iso(5)).counts,null);assert.equal(backlogAt(next.data,iso(6)).counts.backlog,1);
});
test('checkpoint rejects future or missing frontier evidence',()=>{
 const {s}=base();s.cmd('markHistoryGap',{},3);s.cmd('reestablishCoverage',{confirm:true},4);const bad=structuredClone(s.data);bad.events.at(-1).payload.frontierIds=[];assert.equal(validatePayload(bad),true);assert.equal(APP.validatePayload(bad),false);
 const other=structuredClone(s.data);other.events.at(-1).payload.frontierIds=['00000000-0000-4000-8000-999999999999'];assert.equal(APP.validatePayload(other),false);
});
test('duplicate keep one appends void and resolution, retains immutable originals and converges on older branch',()=>{
 const {data,a}=duplicate(),s=session(data,300),conflict=data.historyConflicts[0],chosen=conflict.eventIds[0],before=structuredClone(data.events);
 assert.equal(totals(data).watchCount,0);assert.throws(()=>s.cmd('reestablishCoverage',{confirm:true},4));
 s.cmd('resolveDuplicateWatch',{conflictId:conflict.id,action:'keepOne',chosenEventId:chosen},4);
 assert.deepEqual(s.data.events.slice(0,before.length),before);assert.equal(s.data.watchRecords.filter(r=>r.voided).length,1);assert.equal(s.data.historyConflicts[0].state,'resolved');assert.equal(totals(s.data).watchCount,1);assert.equal(totals(s.data).actualMinutes,90);
 const merged=mergeRecovery(s.data,a);assert.equal(APP.validatePayload(merged),true);assert.equal(totals(merged).watchCount,1);assert.equal(merged.events.length,s.data.events.length);assert.deepEqual(merged,mergeRecovery(a,s.data));
});
test('duplicate keep all is explicit, never automatically collapses observations',()=>{
 const {data,b}=duplicate(),s=session(data,300),c=data.historyConflicts[0];s.cmd('resolveDuplicateWatch',{conflictId:c.id,action:'keepAll'},4);
 assert.equal(s.data.watchRecords.filter(r=>r.voided).length,0);assert.equal(s.data.events.length,data.events.length+1);assert.equal(totals(s.data).watchCount,2);assert.equal(totals(mergeRecovery(s.data,b)).actualMinutes,180);
 assert.throws(()=>s.cmd('resolveDuplicateWatch',{conflictId:c.id,action:'keepAll'},5));
});
test('forged duplicate resolution without causal void evidence rejected',()=>{
 const {data}=duplicate(),s=session(data,300),c=data.historyConflicts[0];s.cmd('resolveDuplicateWatch',{conflictId:c.id,action:'keepAll'},4);const bad=structuredClone(s.data);bad.events.at(-1).payload.duplicateAction='keepOne';bad.events.at(-1).payload.chosenEventId=c.eventIds[0];assert.equal(validatePayload(bad),true);assert.equal(APP.validatePayload(bad),false);
});
test('overlapping duplicate and status conflicts cannot bypass either open conflict',()=>{
 const {s,cycleId,titleId}=base(),a=session(s.data,100),b=session(s.data,200);for(const [x,status] of [[a,'paused'],[b,'watched']]){x.cmd('recordWatch',{cycleId},3);x.cmd('setStatus',{titleId,status},4);}const d=merge(a.data,b.data),next=session(d,300),c=d.historyConflicts.find(x=>x.kind==='duplicateWatch');assert.throws(()=>next.cmd('resolveDuplicateWatch',{conflictId:c.id,action:'keepAll'},5));assert.equal(APP.validatePayload(d),true);assert.equal(d.historyConflicts.filter(x=>x.state==='open').length,2);
 const status=d.historyConflicts.find(x=>x.kind==='status');next.cmd('resolveStatusConflict',{conflictId:status.id,chosenEventId:status.eventIds[0]},5);next.cmd('resolveDuplicateWatch',{conflictId:c.id,action:'keepAll'},6);assert.equal(next.data.historyConflicts.filter(x=>x.state==='open').length,0);
});
test('encrypted live restore keeps resolved duplicate decision and historical gap evidence',async()=>{
 const {data,b}=duplicate(),s=session(data,300),c=data.historyConflicts[0];s.cmd('resolveDuplicateWatch',{conflictId:c.id,action:'keepOne',chosenEventId:c.eventIds[0]},4);s.cmd('markHistoryGap',{},5);s.cmd('reestablishCoverage',{confirm:true},6);
 const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
 const vault=prefix=>createVault({storagePrefix:prefix,storage:memory(),kdfIterations:100000,validatePayload:APP.validatePayload,reconcilePayload:APP.reconcilePayload,restoreMode:APP.restoreMode});
 const v=vault('films-coverage-current'),other=vault('films-coverage-backup');
 try{await v.create('synthetic current password',s.data);await other.create('synthetic backup password',b);await v.restoreBackup(other.getEnvelope(),'synthetic backup password');v.lock();await v.unlockWithPassword('synthetic current password');assert.equal(totals(v.getData()).watchCount,1);assert.equal(backlogAt(v.getData(),iso(5)).counts,null);assert.equal(backlogAt(v.getData(),iso(6)).counts.backlog,1);}finally{await v.dispose();await other.dispose();}
});
