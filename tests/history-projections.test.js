import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCommand} from '../js/domain/mutations.js';
import {initialData,merge,validatePayload} from '../js/data/foundation.js';
import {auditHistory,backlogAt,backlogSeries,viewingSummary} from '../js/history/projections.js';
const at=Date.parse('2026-01-01T10:00:00.000Z'),iso=n=>new Date(at+n*1000).toISOString();
function session(snapshot=initialData(),start=0){let data=structuredClone(snapshot),i=start;return {get data(){return data},cmd(type,fields={},seconds=0){const r=applyCommand(data,{type,...fields},{now:at+seconds*1000,makeIdentity:n=>({id:'00000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});data=r.data;return r.entityId;}};}
function movie(s){return s.cmd('addTitle',{mediaType:'movie',title:'Fixture'},1);}
const summary=(d,from='2026-01-01',to='2026-12-31',zone='Europe/Amsterdam')=>viewingSummary(d,{from,to,zone});
test('explicit empty baseline; no invented zero before checkpoint, gap never interpolated',()=>{
 const s=session();assert.equal(backlogAt(s.data,iso(0)).counts,null);s.cmd('initializeHistory');const t=movie(s);s.cmd('setStatus',{titleId:t,status:'watched'},2);s.cmd('markHistoryGap',{},3);
 assert.deepEqual(backlogSeries(s.data,[-1,0,1,2,3,4].map(iso)).map(x=>x.coverage),['unknown','known','known','known','unknown','unknown']);
 assert.equal(backlogAt(s.data,iso(0)).total,0);assert.equal(backlogAt(s.data,iso(1)).counts.backlog,1);assert.equal(backlogAt(s.data,iso(2)).counts.watched,1);assert.throws(()=>s.cmd('initializeHistory',{},4));
});
test('no retrospective baseline for an existing library',()=>{const s=session();movie(s);assert.throws(()=>s.cmd('initializeHistory',{},2));assert.equal(backlogAt(s.data,iso(2)).reason,'noBaseline');});
test('unique active titles per status; removal and restore preserve earlier periods',()=>{const s=session();s.cmd('initializeHistory');const t=movie(s);s.cmd('removeTitle',{titleId:t},2);s.cmd('restoreTitle',{titleId:t},3);assert.deepEqual([1,2,3].map(n=>backlogAt(s.data,iso(n)).total),[1,0,1]);});
test('causal time inversion marks uncertain cut, does not choose clock winner',()=>{const s=session();s.cmd('initializeHistory');const t=movie(s);s.cmd('setStatus',{titleId:t,status:'inProgress'},3);s.cmd('setStatus',{titleId:t,status:'watched'},2);assert.equal(backlogAt(s.data,iso(2)).reason,'causalTimeAmbiguity');assert.equal(backlogAt(s.data,iso(3)).counts.watched,1);});
test('historical status conflict unknown until explicit resolution, not retroactively erased',()=>{
 const s=session();s.cmd('initializeHistory');const t=movie(s),a=session(s.data,100),b=session(s.data,200);a.cmd('setStatus',{titleId:t,status:'watched'},2);b.cmd('setStatus',{titleId:t,status:'paused'},3);const x=merge(a.data,b.data);assert.equal(auditHistory(x).valid,true);assert.equal(backlogAt(x,iso(3)).reason,'historicalConflict');const r=session(x,300);r.cmd('resolveStatusConflict',{conflictId:x.historyConflicts[0].id,chosenEventId:b.data.events.at(-1).id},4);assert.equal(auditHistory(r.data).valid,true);assert.equal(backlogAt(r.data,iso(3)).counts,null);assert.equal(backlogAt(r.data,iso(4)).counts.paused,1);
});
test('actual and estimated minutes separate; correction uses effective date, void excludes watch',()=>{
 const s=session(),t=movie(s),c=s.cmd('startCycle',{titleId:t},2);
 const w=s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-01-02',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:90,durationSource:'estimate'},3);
 s.cmd('correctWatch',{recordId:w,effectiveAt:'2026-02-02',durationMinutes:85,durationSource:'actual'},4);
 const u=s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-02-03',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:40,durationSource:'estimate'},5);
 s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-02-04',datePrecision:'day',timeZone:'Europe/Amsterdam'},6);s.cmd('recordWatch',{cycleId:c},7);
 assert.equal(summary(s.data,'2026-01-01','2026-01-31').totals.watchCount,0);
 const totals=summary(s.data,'2026-02-01','2026-02-28').totals;assert.equal(totals.watchCount,3);assert.equal(totals.actualMinutes,85);assert.equal(totals.estimatedMinutes,40);assert.equal(totals.unknownDurationCount,1);assert.equal(totals.unknownDateCount,1);
 s.cmd('voidWatch',{recordId:u},8);assert.equal(summary(s.data).totals.estimatedMinutes,0);assert.equal(auditHistory(s.data).valid,true);
});
test('day precision in another zone is ambiguous, exact instants use DST and local calendar',()=>{
 const s=session(),t=movie(s),c=s.cmd('startCycle',{titleId:t},2);
 for(const effectiveAt of ['2026-03-29T22:30:00.000Z','2026-10-25T00:30:00.000Z','2026-10-25T01:30:00.000Z'])s.cmd('recordWatch',{cycleId:c,effectiveAt,datePrecision:'instant',durationMinutes:30,durationSource:'actual'},3);
 s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-03-30',datePrecision:'day',timeZone:'America/New_York'},4);
 assert.equal(summary(s.data,'2026-03-30','2026-03-30').totals.watchCount,1);assert.equal(summary(s.data,'2026-10-25','2026-10-25').totals.watchCount,2);assert.equal(summary(s.data).totals.ambiguousDateCount,1);
 assert.throws(()=>summary(s.data,'2026-02-30','2026-12-31'));assert.throws(()=>summary(s.data,'2026-01-01','2026-12-31','Not/AZone'));
});
test('possible duplicate watches excluded rather than counted as two',()=>{
 const s=session(),t=movie(s),c=s.cmd('startCycle',{titleId:t},2),a=session(s.data,100),b=session(s.data,200);
 for(const x of [a,b])x.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-02-02',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:90,durationSource:'actual'},3);
 const d=merge(a.data,b.data),r=summary(d);assert.equal(auditHistory(d).valid,true);assert.equal(r.totals.watchCount,0);assert.equal(r.totals.excludedConflictCount,2);assert.equal(d.watchRecords.length,2);
});
test('projection audit rejects structurally valid changed current state or missing events',()=>{
 const s=session(),t=movie(s),c=s.cmd('startCycle',{titleId:t},2);s.cmd('recordWatch',{cycleId:c,durationMinutes:40,durationSource:'actual'},3);s.cmd('setRating',{titleId:t,score:7},4);
 for(const mutate of [d=>d.mediaTitles[0].status='watched',d=>d.watchRecords[0].durationMinutes=41,d=>d.watchCycles[0].status='completed',d=>d.ratings[0].score=8,d=>d.events.pop()]){
  const d=structuredClone(s.data);mutate(d);assert.equal(validatePayload(d),true);assert.equal(auditHistory(d).valid,false);assert.equal(summary(d).totals,null);assert.equal(backlogAt(d,iso(5)).counts,null);
 }
});
test('projection is order independent; unknown dates never assigned to registration year',()=>{
 const s=session(),t=movie(s),c=s.cmd('startCycle',{titleId:t},2);s.cmd('recordWatch',{cycleId:c},3);const d=structuredClone(s.data);d.events.reverse();assert.deepEqual(auditHistory(d),auditHistory(s.data));assert.deepEqual(summary(d),summary(s.data));assert.equal(summary(d).totals.watchCount,0);assert.equal(summary(d).totals.unknownDateCount,1);
});
