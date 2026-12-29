import test from 'node:test';
import assert from 'node:assert/strict';
import {auditHistory} from '../js/history/projections.js';
import {validatePayload} from '../js/data/validation.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {conflictIdentity} from '../js/history/causality.js';
import {performanceFixture,remoteFixture} from './performance-fixture.mjs';

const syntheticId=n=>'50000000-0000-4000-8000-'+String(n).padStart(12,'0');
const valid={valid:true,issues:[]};
function statusBranch(data,resolve){
 const title=data.mediaTitles[0],root=data.events.find(e=>e.kind==='titleAdded'&&e.aggregateId===title.id);
 const at='2026-04-29T12:00:00.000Z',now=Date.parse(at);
 const make=(id,kind,payload,parents,entityId=title.id)=>({id,createdAt:now,updatedAt:now,eventVersion:1,kind,aggregateId:title.id,entityId,watchCycleId:null,parentEventIds:parents,recordedAt:at,effectiveAt:at,datePrecision:'instant',timeZone:null,source:'manual',payload});
 const left=syntheticId(999999999991),right=syntheticId(999999999992),resolution=syntheticId(999999999993);
 data.events.push(make(left,'statusChanged',{status:'inProgress'},[root.id]),make(right,'statusChanged',{status:'paused'},[root.id]));
 const id=conflictIdentity('status',title.id,[left,right]);
 data.historyConflicts.push({id,createdAt:now,updatedAt:now,kind:'status',aggregateId:title.id,eventIds:[left,right],state:resolve?'resolved':'open',resolutionEventId:resolve?resolution:null});
 title.status='inProgress';title.updatedAt=now;
 if(resolve)data.events.push(make(resolution,'conflictResolved',{conflictId:id,chosenEventId:left},[left,right],id));
}
function freeze(x){if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;}
test('audit-local chain proof preserves valid and reordered fixture results and source ownership',()=>{
 const data=performanceFixture('small'),before=structuredClone(data);
 const remote=remoteFixture(data),reversed=structuredClone(remote);reversed.events.reverse();
 const rotated=structuredClone(data);rotated.events.push(...rotated.events.splice(0,51));
 for(const source of [data,remote,reversed,rotated]){
  const original=structuredClone(source);freeze(source);
  assert.deepEqual(auditHistory(source),valid);assert.equal(validateVaultPayload(source),true);assert.deepEqual(source,original);
 }
 assert.deepEqual(data,before);
});
test('the full structural gate and cross-aggregate parent checks remain fail closed',()=>{
 const original=performanceFixture('small');
 for(const mutate of [x=>x.events[1].parentEventIds.push(syntheticId(999999999998)),x=>x.events[1].parentEventIds.push(x.events[1].id),x=>{const a=x.events[1],b=x.events[2];a.parentEventIds=[b.id];b.parentEventIds=[a.id];},x=>delete x.events[2],x=>x.events.extra=true,x=>x.token='synthetic']){
  const d=structuredClone(original);mutate(d);
  assert.equal(validatePayload(d),false);assert.deepEqual(auditHistory(d),{valid:false,issues:[{code:'schema',id:null}]});assert.equal(validateVaultPayload(d),false);
 }
 const d=structuredClone(original),a=d.events.find(e=>e.kind==='titleAdded'),b=d.events.find(e=>e.kind==='titleAdded'&&e.id!==a.id);b.parentEventIds=[a.id];
 assert.equal(validatePayload(d),true);assert.ok(auditHistory(d).issues.some(i=>i.code==='crossAggregateParent'&&i.id===b.id));assert.equal(validateVaultPayload(d),false);
});
test('branching and resolved histories retain explicit conflict evidence and DAG fallback',()=>{
 const base=performanceFixture('small'),open=structuredClone(base),resolved=structuredClone(base);
 statusBranch(open,false);statusBranch(resolved,true);
 for(const d of [open,resolved]){assert.deepEqual(auditHistory(d),valid);assert.equal(validateVaultPayload(d),true);const reversed=structuredClone(d);reversed.events.reverse();assert.deepEqual(auditHistory(reversed),valid);}
 const omitted=structuredClone(open);omitted.historyConflicts=[];assert.equal(auditHistory(omitted).valid,false);assert.equal(validateVaultPayload(omitted),false);
 const stale=structuredClone(resolved);stale.events.at(-1).parentEventIds=stale.events.at(-1).parentEventIds.slice(0,1);
 assert.ok(auditHistory(stale).issues.some(i=>i.code==='resolutionCausality'));assert.equal(validateVaultPayload(stale),false);
});
test('audit-local proof is never reused across mutation, correction or restoration',()=>{
 const d=performanceFixture('small'),w=d.watchRecords[0],previous=w.durationMinutes;
 assert.deepEqual(auditHistory(d),valid);w.durationMinutes=1;
 assert.ok(auditHistory(d).issues.some(i=>i.code==='watchProjection'&&i.id===w.id));assert.equal(validateVaultPayload(d),false);
 w.durationMinutes=previous;assert.deepEqual(auditHistory(d),valid);
 const p=d.events.find(e=>e.entityId===w.id&&e.kind==='watchRecorded'),e=structuredClone(p);e.id=syntheticId(999999999991);e.kind='watchCorrected';e.parentEventIds=[p.id];e.payload.durationMinutes=71;w.durationMinutes=71;d.events.push(e);
 assert.deepEqual(auditHistory(d),valid);assert.equal(validateVaultPayload(d),true);
 const duplicate=structuredClone(p);duplicate.id=syntheticId(999999999992);d.events.push(duplicate);
 assert.ok(auditHistory(d).issues.some(i=>i.code==='watchProjection'));assert.equal(validateVaultPayload(d),false);
});
