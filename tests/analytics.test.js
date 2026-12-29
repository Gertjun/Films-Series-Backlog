import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge} from '../js/data/foundation.js';
import {applyCommand} from '../js/domain/mutations.js';
import {auditHistory,backlogAt,backlogBreakdownSeries,viewingSummary,viewingObservations} from '../js/history/projections.js';
import {analyzeYear,calendarBoundary,analysisDay} from '../js/domain/analytics.js';
const date=s=>Date.parse(s);
const asOf='2026-04-15T12:00:00.000Z';
function fixture(snapshot=initialData(),start=0){
 let d=structuredClone(snapshot),i=start;
 return {get data(){return d;},cmd(type,fields={},at='2026-01-01T10:00:00.000Z'){
  const r=applyCommand(d,{type,...fields},{now:date(at),makeIdentity:n=>({id:'10000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});
  d=r.data;return r.entityId;
 }};
}
const report=d=>analyzeYear(d,{year:2026,asOf});
const at=(month,day=1)=>'2026-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')+'T10:00:00.000Z';
const dayWatch=(s,cycleId,day,fields={},recorded=at(4,10))=>s.cmd('recordWatch',{cycleId,effectiveAt:day,datePrecision:'day',timeZone:'Europe/Amsterdam',...fields},recorded);
test('calendar boundaries follow Amsterdam DST and UTC year transitions',()=>{
 assert.equal(calendarBoundary('2026-03-29'),'2026-03-28T23:00:00.000Z');
 assert.equal(calendarBoundary('2026-03-30'),'2026-03-29T22:00:00.000Z');
 assert.equal(calendarBoundary('2026-10-25'),'2026-10-24T22:00:00.000Z');
 assert.equal(calendarBoundary('2026-10-26'),'2026-10-25T23:00:00.000Z');
 assert.equal(calendarBoundary('2027-01-01'),'2026-12-31T23:00:00.000Z');
 assert.equal(analysisDay(date('2026-12-31T23:30:00Z')),'2027-01-01');
 assert.throws(()=>calendarBoundary('2026-02-30'));assert.throws(()=>analyzeYear(initialData(),{year:2027,asOf}));
});
test('unknown initial stock is not zero; partial month stops at asOf and no future months',()=>{
 const r=report(initialData());assert.equal(r.months.length,4);assert.equal(r.months[3].partial,true);assert.equal(r.months[3].at,asOf);
 assert.equal(r.months[3].to,'2026-04-15');assert.ok(r.months.every(m=>m.backlog.byType===null&&m.backlog.reason==='noBaseline'));
 assert.equal(r.coverage,'observedOnly');assert.equal(r.totals.watchCount,0);assert.equal(r.totals.actualCount,0);assert.equal(r.ratings.average,null);
});
test('historical movie and series stock follows causal status and removals, not current labels',()=>{
 const s=fixture();s.cmd('initializeHistory',{},at(1,2));const m=s.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,3));
 const t=s.cmd('addTitle',{mediaType:'series',title:'Serie'},at(2,2));
 s.cmd('setStatus',{titleId:m,status:'watched'},at(2,3));s.cmd('removeTitle',{titleId:t},at(3,4));s.cmd('restoreTitle',{titleId:t},at(4,5));
 const r=report(s.data);assert.deepEqual(r.months.map(x=>[x.backlog.byType.movie.backlog,x.backlog.byType.series.backlog,x.backlog.total]),[[1,0,1],[0,1,2],[0,0,1],[0,1,2]]);
 for(const month of r.months){const {byType,...base}=month.backlog;assert.deepEqual(base,backlogAt(s.data,month.at));}
 assert.equal(r.inventory.series.backlog,1);assert.equal(r.inventory.movie.watched,1);
});
test('unknown historical gap and causal conflict never interpolate or select a timestamp winner',()=>{
 const s=fixture();s.cmd('initializeHistory',{},at(1,2));const m=s.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,3));s.cmd('markHistoryGap',{},at(2,1));s.cmd('reestablishCoverage',{confirm:true},at(4,1));
 const r=report(s.data);assert.deepEqual(r.months.map(m=>m.backlog.coverage),['known','unknown','unknown','known']);
 assert.equal(r.months[1].backlog.byType,null);
 const q=fixture();q.cmd('initializeHistory',{},at(1,2));const id=q.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,3));
 const a=fixture(q.data,100),b=fixture(q.data,200);a.cmd('setStatus',{titleId:id,status:'watched'},at(2,1));b.cmd('setStatus',{titleId:id,status:'paused'},at(2,2));
 const merged=merge(a.data,b.data),r2=report(merged);
 assert.equal(r2.months[0].backlog.byType.movie.backlog,1);assert.equal(r2.months[1].backlog.reason,'historicalConflict');assert.equal(r2.inventory.conflictCount,1);
});
test('observed minutes, corrected date, void and unknown date/duration remain separate',()=>{
 const s=fixture();s.cmd('initializeHistory');const m=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),c=s.cmd('startCycle',{titleId:m});
 const w=dayWatch(s,c,'2026-01-03',{durationMinutes:80,durationSource:'estimate'});
 s.cmd('correctWatch',{recordId:w,effectiveAt:'2026-02-04',durationMinutes:90,durationSource:'actual'},at(4,11));
 dayWatch(s,c,'2026-02-05',{durationMinutes:30,durationSource:'estimate'},at(4,12));
 dayWatch(s,c,'2026-03-02',{},at(4,12));
 s.cmd('recordWatch',{cycleId:c},at(4,12));
 dayWatch(s,c,'2026-03-02',{timeZone:'America/New_York'},at(4,12));
 const voided=dayWatch(s,c,'2026-02-07',{durationMinutes:20,durationSource:'actual'},at(4,12));s.cmd('voidWatch',{recordId:voided},at(4,13));
 const before=structuredClone(s.data),r=report(s.data);
 assert.equal(r.totals.watchCount,3);assert.equal(r.totals.actualMinutes,90);assert.equal(r.totals.estimatedMinutes,30);assert.equal(r.totals.actualCount,1);assert.equal(r.totals.estimatedCount,1);
 assert.equal(r.totals.unknownDurationCount,1);assert.equal(r.totals.unknownDateCount,1);assert.equal(r.totals.ambiguousDateCount,1);
 assert.deepEqual(r.months.map(m=>m.viewing.watchCount),[0,2,1,0]);
 const p=viewingSummary(s.data,{from:r.from,to:r.to});for(const [k,v] of Object.entries(p.totals))assert.equal(r.totals[k],v);
 assert.deepEqual(s.data,before);
 const obs=viewingObservations(s.data,{from:r.from,to:r.to});obs.rows[0].record.durationMinutes=999;assert.deepEqual(s.data,before);
});
test('actual viewing date instant and calendar zone, unknown dates are never assigned',()=>{
 const s=fixture();const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),c=s.cmd('startCycle',{titleId:t});
 s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-02-28T23:30:00.000Z',datePrecision:'instant',durationMinutes:20,durationSource:'actual'},at(4,10));
 assert.deepEqual(report(s.data).months.map(m=>m.viewing.watchCount),[0,0,1,0]);
 assert.deepEqual(analyzeYear(s.data,{year:2026,asOf,zone:'UTC'}).months.map(m=>m.viewing.watchCount),[0,1,0,0]);
});
test('service and current genres, series/season/round groups, 0 rating and null are distinct',()=>{
 const s=fixture();s.cmd('initializeHistory');const service=s.cmd('addService',{name:'Fixture',region:'NL',subscription:true});
 const m=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),t=s.cmd('addTitle',{mediaType:'series',title:'Serie'});
 s.cmd('editTitle',{titleId:m,genres:['Drama','Mysterie']});s.cmd('editTitle',{titleId:t,genres:['drama']});
 const c=s.cmd('startCycle',{titleId:m}),sc=s.cmd('startCycle',{titleId:t}),season=s.cmd('addSeason',{titleId:t,number:1,special:false}),ep=s.cmd('addEpisode',{seasonId:season,number:1});
 dayWatch(s,c,'2026-02-01',{serviceId:service,durationMinutes:80,durationSource:'actual'});
 dayWatch(s,sc,'2026-02-02',{episodeId:ep,durationMinutes:40,durationSource:'estimate'});
 dayWatch(s,sc,'2026-02-03',{episodeId:ep});
 s.cmd('setRating',{titleId:m,score:0},at(4,11));s.cmd('setRating',{titleId:t,score:null},at(4,11));
 const r=report(s.data);assert.equal(r.totals.filmWatches,1);assert.equal(r.totals.episodeWatches,2);
 assert.equal(r.groups.genres.find(g=>g.key==='genre:drama').watchCount,3);assert.equal(r.groups.genres.reduce((a,g)=>a+g.watchCount,0),4);
 assert.equal(r.groups.services.find(g=>g.key===service).actualMinutes,80);assert.equal(r.groups.services.find(g=>g.key==='unknown').watchCount,2);
 assert.equal(r.groups.series[0].watchCount,2);assert.equal(r.groups.seasons[0].watchCount,2);assert.equal(r.groups.cycles.length,2);
 assert.equal(r.ratings.ratedCount,1);assert.equal(r.ratings.unratedCount,1);assert.equal(r.ratings.average,0);assert.equal(r.ratings.distribution[0].count,1);
 const permuted=structuredClone(s.data);for(const v of Object.values(permuted))if(Array.isArray(v))v.reverse();assert.deepEqual(report(permuted),r);
});
test('possible duplicates excluded, forged projections fail closed without statistics',()=>{
 const s=fixture(),m=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),c=s.cmd('startCycle',{titleId:m});
 const a=fixture(s.data,100),b=fixture(s.data,200);for(const q of [a,b])dayWatch(q,c,'2026-02-01',{durationMinutes:90,durationSource:'actual'});
 const d=merge(a.data,b.data),r=report(d);assert.equal(r.totals.watchCount,0);assert.equal(r.totals.excludedConflictCount,2);assert.deepEqual(r.groups.services,[]);
 const forged=structuredClone(d);forged.watchRecords[0].durationMinutes=91;assert.equal(auditHistory(forged).valid,false);const x=report(forged);assert.equal(x.totals,null);assert.equal(x.groups,null);assert.ok(x.months.every(m=>m.backlog.byType===null));
});

test('gross inflow and outflow include repeated transitions at the same causal instant',()=>{
 const s=fixture();s.cmd('initializeHistory',{},'2025-12-31T10:00:00.000Z');
 const m=s.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,2));
 s.cmd('setStatus',{titleId:m,status:'watched'},at(1,3));s.cmd('setStatus',{titleId:m,status:'backlog'},at(1,3));
 s.cmd('removeTitle',{titleId:m},at(2,1));s.cmd('restoreTitle',{titleId:m},at(2,2));
 const t=s.cmd('addTitle',{mediaType:'series',title:'Serie'},at(2,3));s.cmd('setStatus',{titleId:t,status:'paused'},at(3,1));
 const r=report(s.data);
 assert.deepEqual(r.months.map(m=>m.flow.byType),[
 {movie:{inflow:2,outflow:1},series:{inflow:0,outflow:0}},
 {movie:{inflow:1,outflow:1},series:{inflow:1,outflow:0}},
 {movie:{inflow:0,outflow:0},series:{inflow:0,outflow:1}},
 {movie:{inflow:0,outflow:0},series:{inflow:0,outflow:0}}]);
 assert.equal(r.backlogAge.rows.length,1);assert.equal(r.backlogAge.rows[0].enteredAt,at(2,2));assert.equal(r.backlogAge.rows[0].days,72);
 const d=structuredClone(s.data);d.events.reverse();assert.deepEqual(report(d),r);
});
test('stock recovery does not invent gross flow or age through a history gap',()=>{
 const s=fixture();s.cmd('initializeHistory',{},'2025-12-31T10:00:00.000Z');const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,2));
 s.cmd('markHistoryGap',{},at(2,1));s.cmd('reestablishCoverage',{confirm:true},at(2,3));
 let r=report(s.data);assert.equal(r.months[1].backlog.coverage,'known');assert.equal(r.months[1].flow.coverage,'unknown');assert.equal(r.backlogAge.rows[0].enteredAt,null);
 s.cmd('setStatus',{titleId:t,status:'watched'},at(3,1));s.cmd('setStatus',{titleId:t,status:'backlog'},at(3,2));r=report(s.data);
 assert.equal(r.months[2].flow.byType.movie.inflow,1);assert.equal(r.backlogAge.rows[0].enteredAt,at(3,2));
});
test('causal clock inversion within otherwise known period prevents gross flow',()=>{
 const s=fixture();s.cmd('initializeHistory',{},'2025-12-31T10:00:00.000Z');const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,2));
 s.cmd('setStatus',{titleId:t,status:'watched'},at(2,3));s.cmd('setStatus',{titleId:t,status:'backlog'},at(2,2));
 const r=report(s.data);assert.equal(r.months[1].backlog.coverage,'known');assert.equal(r.months[1].flow.reason,'causalTimeAmbiguity');assert.equal(r.backlogAge.rows[0].enteredAt,null);
});
test('a same-time concurrent stock change never selects an arbitrary ordering',()=>{
 const s=fixture();s.cmd('initializeHistory',{},'2025-12-31T10:00:00.000Z');const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'},at(1,2));
 const a=fixture(s.data,100),b=fixture(s.data,200);a.cmd('setStatus',{titleId:t,status:'watched'},at(2,1));b.cmd('setStatus',{titleId:t,status:'watched'},at(2,1));
 const r=report(merge(a.data,b.data));assert.equal(r.months[1].backlog.coverage,'known');assert.equal(r.months[1].flow.reason,'simultaneousStockAmbiguity');
});

test('year comparison uses matching elapsed calendar period and separate known duration counts',()=>{
 const s=fixture();const t=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),c=s.cmd('startCycle',{titleId:t});
 dayWatch(s,c,'2025-03-01',{durationMinutes:50,durationSource:'actual'});
 dayWatch(s,c,'2025-05-01',{durationMinutes:99,durationSource:'actual'});
 dayWatch(s,c,'2026-03-01',{durationMinutes:80,durationSource:'estimate'});
 const r=report(s.data);assert.equal(r.comparison.previous.to,'2025-04-15');assert.equal(r.comparison.previous.totals.actualMinutes,50);assert.equal(r.comparison.current.totals.actualCount,0);assert.equal(r.comparison.current.totals.estimatedMinutes,80);
 const leap=analyzeYear(s.data,{year:2024,asOf:'2024-02-29T12:00:00.000Z'});assert.equal(leap.comparison.previous.to,'2023-02-28');
 assert.equal(analyzeYear(s.data,{year:2025,asOf}).comparison.previous.to,'2024-12-31');
});
test('distinct viewing days, titles, episodes and cycles do not collapse watch registrations; round ratings separate',()=>{
 const s=fixture(),t=s.cmd('addTitle',{mediaType:'series',title:'Serie'}),season=s.cmd('addSeason',{titleId:t,number:1,special:false}),ep=s.cmd('addEpisode',{seasonId:season,number:1}),c=s.cmd('startCycle',{titleId:t});
 dayWatch(s,c,'2026-02-02',{episodeId:ep});dayWatch(s,c,'2026-02-02',{episodeId:ep});dayWatch(s,c,'2026-02-03',{episodeId:ep});
 s.cmd('setRating',{titleId:t,score:9});s.cmd('setRating',{titleId:t,cycleId:c,score:0});
 const r=report(s.data);assert.equal(r.totals.watchCount,3);assert.equal(r.behavior.viewingDays,2);assert.equal(r.behavior.distinctTitles,1);assert.equal(r.behavior.distinctEpisodes,1);assert.equal(r.behavior.distinctCycles,1);assert.equal(r.behavior.weekdays[0].watchCount,2);assert.equal(r.behavior.weekdays[1].watchCount,1);assert.equal(r.ratings.average,9);assert.equal(r.roundRatings.average,0);
});
test('dashboard current inventory, priority, known next and upcoming episodes are manual and read-only',async()=>{
 const {dashboardSummary}=await import('../js/domain/analytics.js');
 const s=fixture(),m=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),t=s.cmd('addTitle',{mediaType:'series',title:'Serie'}),season=s.cmd('addSeason',{titleId:t,number:1,special:false});
 const ep=s.cmd('addEpisode',{seasonId:season,number:1,releaseDay:'2026-01-02'}),future=s.cmd('addEpisode',{seasonId:season,number:2,releaseDay:'2026-05-01'});
 s.cmd('setPriority',{titleId:m,priority:4});s.cmd('setStatus',{titleId:t,status:'inProgress'});const c=s.cmd('startCycle',{titleId:t});
 const before=structuredClone(s.data),d=dashboardSummary(s.data,{asOf});assert.deepEqual(s.data,before);assert.equal(d.counts.movieBacklog,1);assert.equal(d.counts.seriesInProgress,1);assert.equal(d.priorities[0].id,m);assert.equal(d.ongoing[0].next.episode,1);assert.equal(d.ongoing[0].catalogComplete,false);assert.equal(d.upcoming[0].episodeId,future);
 dayWatch(s,c,'2026-02-02',{episodeId:ep,durationMinutes:42,durationSource:'actual'});
 const after=dashboardSummary(s.data,{asOf});assert.equal(after.viewing.actualMinutes,42);assert.equal(after.ongoing[0].next,null);
});
