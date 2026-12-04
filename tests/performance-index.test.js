import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceFixture,remoteFixture,asOf} from './performance-fixture.mjs';
import {auditHistory,annualHistory,backlogBreakdownSeries,backlogActivity,viewingObservations} from '../js/history/projections.js';
import {seriesProgress,seriesEpisodes,seriesProjectionIndex} from '../js/domain/series.js';
import {merge} from '../js/data/foundation.js';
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
