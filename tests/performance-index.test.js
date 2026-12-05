import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceFixture,remoteFixture,asOf} from './performance-fixture.mjs';
import {auditHistory,annualHistory,backlogBreakdownSeries,backlogActivity,viewingObservations} from '../js/history/projections.js';
import {seriesProgress,seriesEpisodes,seriesProjectionIndex} from '../js/domain/series.js';
import {merge,validatePayload,initialData} from '../js/data/foundation.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {isFoundation} from '../js/data/validation.js';
import {canonical} from '../js/history/causality.js';
import {dashboardSummary} from '../js/domain/analytics.js';
import {equal} from '../js/history/causality.js';
test('indexed display agrees with full per-title projection on independently audited fixture',()=>{
 const d=performanceFixture('small'),before=structuredClone(d);assert.ok(auditHistory(d).valid);
 const index=seriesProjectionIndex(d);
 for(const t of d.mediaTitles.filter(t=>t.type==='series')){
  assert.deepEqual(index.progress(t.id,{day:'2026-04-30'}),seriesProgress(d,t.id,{day:'2026-04-30'}));
  assert.deepEqual(index.episodes(t.id),seriesEpisodes(d,t.id));
 }
 assert.deepEqual(d,before);
 const dashboard=dashboardSummary(d,{asOf});assert.equal(dashboard.counts.seriesBacklog,50);assert.equal(dashboard.upcoming.length,10);
});
test('indexed reconciliation retains complete evidence in descendant and reversed merge',()=>{
 const d=performanceFixture('small'),r=remoteFixture(d);assert.ok(auditHistory(r).valid);
 const a=merge(d,r),b=merge(r,d);assert.ok(auditHistory(a).valid);assert.ok(equal(a,b));assert.equal(a.events.length,r.events.length);assert.equal(a.mediaTitles.find(t=>t.id===r.mediaTitles[0].id).status,'inProgress');
 const map=new Map(a.events.map(e=>[e.id,e]));for(const e of d.events)assert.ok(equal(map.get(e.id),e));
});

test('annual batch matches individually audited projections, including reversed DAG order and tampered snapshot',()=>{
 const d=performanceFixture('small'),r=remoteFixture(d),options={period:{from:'2026-01-01',to:'2026-04-30'},priorPeriod:{from:'2025-01-01',to:'2025-04-30'},instants:['2026-01-31T23:59:59.999Z',asOf],periods:[{start:'2025-12-31T23:59:59.999Z',end:asOf}],asOf};
 const expected=x=>({view:viewingObservations(x,options.period),stock:backlogBreakdownSeries(x,options.instants),activity:backlogActivity(x,options.periods,asOf),prior:viewingObservations(x,options.priorPeriod)});
 for(const input of [d,r]){
  const reversed=structuredClone(input);reversed.events.reverse();
  assert.ok(auditHistory(reversed).valid);
  assert.deepEqual(annualHistory(input,options),expected(input));
  assert.deepEqual(annualHistory(reversed,options),annualHistory(input,options));
  const bad=structuredClone(input);bad.mediaTitles[1].status='stopped';
  assert.equal(annualHistory(bad,options).view.totals,null);
  assert.equal(annualHistory(bad,options).stock[0].reason,'projectionMismatch');
  assert.equal(annualHistory(bad,options).activity.age.reason,'projectionMismatch');
  assert.equal(annualHistory(bad,options).prior.totals,null);
 }
});

test('single vault validation boundary agrees with the prior structural plus audit contract',()=>{
 const valid=performanceFixture('small'),bad=structuredClone(valid),causal=structuredClone(valid);
 bad.events[1].parentEventIds=['50000000-0000-4000-8000-999999999998'];
 causal.mediaTitles[0].status='stopped';
 const reversed=structuredClone(valid);reversed.events.reverse();
 const legacy={appId:'films-series-backlog',schema:1,stage:'foundation'};
 const fixtures=[valid,reversed,remoteFixture(valid),bad,causal,initialData(),legacy,{...legacy,extra:true},{...legacy,schema:2},{...legacy,__pwaSync:{version:1,devices:{},deletions:{}}},null,[],{}, {...valid,stage:'foundation'}, {...valid,appId:'other-app'}];
 for(const d of fixtures){
  const before=structuredClone(d);
  assert.equal(validateVaultPayload(d),validatePayload(d)&&(isFoundation(d)||auditHistory(d).valid));
  assert.deepEqual(d,before);
 }
 assert.equal(validateVaultPayload(valid),true);
 assert.equal(validateVaultPayload(legacy),true);
 assert.equal(validateVaultPayload(bad),false);
 assert.equal(validateVaultPayload(causal),false);
});
test('bounded snapshot equality preserves canonical identical merge and immutable conflict rejection',()=>{
 const d=performanceFixture('small'),a=structuredClone(d),b=structuredClone(d);
 for(const key of Object.keys(b))if(Array.isArray(b[key]))b[key].reverse();
 const sorted=structuredClone(d);for(const key of Object.keys(sorted))if(Array.isArray(sorted[key]))sorted[key].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
 assert.deepEqual(merge(a,b),canonical(sorted));
 assert.deepEqual(a,d);
 const tampered=structuredClone(d),e=tampered.events.find(e=>e.kind==='watchRecorded');
 e.source='import';assert.equal(validatePayload(tampered),true);
 assert.throws(()=>merge(d,tampered),e=>e.code==='immutableIdentity');
 assert.throws(()=>merge(tampered,d),e=>e.code==='immutableIdentity');
 const remote=remoteFixture(d);
 assert.ok(equal(merge(d,remote),merge(remote,d)));
});

test('positive JSON equality fast path preserves canonical equality and fallback semantics',()=>{
 const old=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
 const cases=[
  [{a:1,b:[null,{z:0,x:'value'}]},{b:[null,{x:'value',z:-0}],a:1}],
  [{a:[1,2]},{a:[2,1]}],[{a:null},{a:0}],[{a:true},{a:1}],
  [{a:undefined},{}],[[undefined],[null]],[[,1],[null,1]],
  [NaN,null],[new Date(0),{}],[{x:1},{y:1}],
  [Object.assign(Object.create(null),{a:1}),{a:1}],
  [Object.defineProperty({a:1},'hidden',{value:2}),{a:1}],
  [JSON.parse('{"__proto__":{"id":1},"a":2}'),JSON.parse('{"a":2,"__proto__":{"id":1}}')]
 ];
 const d=performanceFixture('small'),r=remoteFixture(d);
 cases.push([d,structuredClone(d)],[d,r]);
 for(const [a,b] of cases){assert.equal(equal(a,b),old(a,b));assert.equal(equal(b,a),old(b,a));}
});

test('merge does not mutate or alias frozen source snapshots, including identical and legacy paths',()=>{
 const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
 const left=freeze(performanceFixture('small')),right=freeze(remoteFixture(left));
 for(const [a,b] of [[left,right],[right,left],[left,left],[left,{appId:'films-series-backlog',schema:1,stage:'foundation'}]]){
  const beforeA=structuredClone(a),beforeB=structuredClone(b),result=merge(a,b);
  assert.ok(auditHistory(result).valid);
  result.mediaTitles[0].title='Changed detached output';
  result.events.find(e=>e.parentEventIds.length).parentEventIds.push('synthetic mutation');
  result.watchRecords[0].voided=true;
  assert.deepEqual(a,beforeA);assert.deepEqual(b,beforeB);
 }
 const invalid=structuredClone(left);invalid.events[0].parentEventIds=['50000000-0000-4000-8000-999999999998'];
 assert.throws(()=>merge(invalid,right),/Ongeldige applicatiekluis/);
});

test('structural array checks still reject holes and enumerable extras',()=>{
 const d=performanceFixture('small');
 for(const mutate of [x=>delete x.events[2],x=>x.events.extra=true,x=>{const e=x.events.find(e=>e.parentEventIds.length);delete e.parentEventIds[0];},x=>{x.events[1].parentEventIds.extra=true;}]){
  const copy=structuredClone(d);mutate(copy);assert.equal(validatePayload(copy),false);assert.equal(validateVaultPayload(copy),false);
 }
 assert.equal(validateVaultPayload(d),true);
});

test('audit-local evidence indices do not retain stale results across calls',()=>{
 const d=performanceFixture('small'),before=structuredClone(d);
 assert.ok(auditHistory(d).valid);
 const watch=d.watchRecords[0],cycle=d.watchCycles.find(c=>c.id===watch.cycleId),previous=watch.durationMinutes;
 watch.durationMinutes=previous===1?2:1;
 assert.ok(validatePayload(d));assert.ok(auditHistory(d).issues.some(i=>i.code==='watchProjection'&&i.id===watch.id));
 watch.durationMinutes=previous;assert.ok(auditHistory(d).valid);
 const checkpoint=d.historyCheckpoints[0],coverage=checkpoint.coverage;
 checkpoint.coverage=coverage==='known'?'unknown':'known';
 assert.ok(auditHistory(d).issues.some(i=>i.code==='checkpointEvidence'&&i.id===checkpoint.id));
 checkpoint.coverage=coverage;assert.ok(auditHistory(d).valid);
 assert.ok(cycle);assert.deepEqual(d,before);
 const reordered=structuredClone(d);reordered.events.reverse();
 assert.deepEqual(auditHistory(reordered),auditHistory(d));
});

test('a sole cycle start must still be a causal ancestor of a recorded watch',()=>{
 const d=performanceFixture('small');
 const watch=d.watchRecords.find(r=>r.episodeId===null);
 const recorded=d.events.find(e=>e.entityId===watch.id);
 const titleAdded=d.events.find(e=>e.aggregateId===watch.titleId&&e.kind==='titleAdded');
 assert.ok(auditHistory(d).valid);
 recorded.parentEventIds=[titleAdded.id];
 assert.ok(validatePayload(d));
 assert.ok(auditHistory(d).issues.some(i=>i.code==='watchCycleEvidence'&&i.id===watch.id));
});
