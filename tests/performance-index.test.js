import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceFixture,remoteFixture,asOf} from './performance-fixture.mjs';
import {auditHistory} from '../js/history/projections.js';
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
