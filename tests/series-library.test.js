import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge,reconcilePayload} from '../js/data/foundation.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {applySeriesAction,seriesProgress,seriesEpisodes,localDay,executeSeriesAction} from '../js/domain/series.js';
import {applyCommand} from '../js/domain/mutations.js';
const now=Date.parse('2026-12-04T10:00:00.000Z'),day='2026-12-04';
const act=(d,c,offset=0)=>applySeriesAction(d,c,{now:now+offset});
function fixture(){
 const a=act(initialData(),{type:'addSeries',title:'Synthetic series'}),titleId=a.entityId;
 const s=act(a.data,{type:'addSeriesSeason',titleId,number:1,special:false}),seasonId=s.entityId;
 let d=s.data,ids=[];
 for(const [number,releaseDay,runtimeMinutes] of [[1,'2026-11-01',45],[2,'2026-12-01',null],[3,'2027-01-01',40],[4,null,42]]){
  const r=act(d,{type:'addSeriesEpisode',titleId,seasonId,number,releaseDay,runtimeMinutes});d=r.data;ids.push(r.entityId);
 }
 const sp=act(d,{type:'addSeriesSeason',titleId,number:0,special:true});
 const ep=act(sp.data,{type:'addSeriesEpisode',titleId,seasonId:sp.entityId,number:1,releaseDay:'2026-11-02'});
 return {d:ep.data,titleId,seasonId,ids,special:ep.entityId};
}
test('series catalog uses stable UUIDs and evidence; no free labels in immutable events',()=>{
 const {d,titleId,seasonId}=fixture();assert.ok(validateVaultPayload(d));
 assert.equal(d.historyCheckpoints.length,1);assert.equal(d.events.filter(e=>e.kind==='episodeAdded').length,5);
 assert.equal(d.events.filter(e=>e.kind==='seasonAdded').length,2);
 assert.throws(()=>act(d,{type:'addSeriesEpisode',titleId,seasonId,number:1}));
 assert.throws(()=>act(d,{type:'addSeries',title:' synthetic  SERIES '}));
 const forged=structuredClone(d);forged.episodes[0].releaseDay='2025-01-01';assert.equal(validateVaultPayload(forged),false);
 const noOrigin=structuredClone(d);delete noOrigin.events.find(e=>e.kind==='episodeAdded').payload.runtimeMinutes;assert.equal(validateVaultPayload(noOrigin),false);
});
test('bulk registration is all-or-nothing and uses separate observations and runtime estimates',()=>{
 const {d,titleId,ids,special}=fixture(),before=structuredClone(d);
 assert.throws(()=>act(d,{type:'logEpisodes',titleId,episodeIds:[ids[0],ids[2]],timeZone:'Europe/Amsterdam'}));
 assert.deepEqual(d,before);
 const b=act(d,{type:'logEpisodes',titleId,episodeIds:[ids[0],ids[1],special],cycleId:null,timeZone:'Europe/Amsterdam',useRuntime:true});
 assert.equal(b.watchIds.length,3);assert.equal(b.data.watchCycles.length,1);assert.equal(b.data.watchRecords.find(w=>w.episodeId===ids[0]).durationMinutes,45);
 assert.equal(b.data.watchRecords.find(w=>w.episodeId===ids[0]).durationSource,'estimate');assert.ok(b.data.watchRecords.every(w=>w.effectiveAt===null&&w.datePrecision==='unknown'));
 assert.equal(b.data.watchRecords.find(w=>w.episodeId===ids[1]).durationMinutes,null);
 assert.deepEqual(b.data.events.slice(0,d.events.length),d.events);assert.ok(validateVaultPayload(b.data));
 assert.throws(()=>act(b.data,{type:'logEpisodes',titleId,episodeIds:[ids[0],ids[3]],timeZone:'Europe/Amsterdam'}),/al bekeken/);
});
test('progress counts unique regular aired episodes, future and unknown separate; explicit repeat not double counted',()=>{
 const {d,titleId,ids,special}=fixture();
 const a=act(d,{type:'logEpisodes',titleId,episodeIds:[ids[1],special,ids[3]],timeZone:'UTC'});
 const p=seriesProgress(a.data,titleId,{day});assert.deepEqual([p.knownAired,p.watchedKnown,p.unknownRelease,p.watchedUnknown,p.future,p.specials,p.watchedSpecials,p.percent,p.nextEpisodeId],[2,1,1,1,1,1,1,null,ids[0]]);
 const b=act(a.data,{type:'logEpisodes',titleId,episodeIds:[ids[1]],repeat:true,timeZone:'UTC'});
 assert.equal(seriesProgress(b.data,titleId,{day}).watchedKnown,1);assert.equal(b.data.watchRecords.length,4);
 const c=act(b.data,{type:'voidEpisodeWatch',recordId:b.watchIds[0]});assert.equal(seriesProgress(c.data,titleId,{day}).watchedKnown,1);
 const first=a.data.watchRecords.find(w=>w.episodeId===ids[1]);const e=act(c.data,{type:'voidEpisodeWatch',recordId:first.id});
 assert.equal(seriesProgress(e.data,titleId,{day}).watchedKnown,0);
 assert.equal(seriesProgress(e.data,titleId,{day:'2027-01-02'}).knownAired,3);
});
test('old restore retains catalog and watches; independent catalog additions union, identity collision blocks',()=>{
 const {d,titleId,seasonId,ids}=fixture();
 const left=act(d,{type:'addSeriesEpisode',titleId,seasonId,number:5,releaseDay:'2026-12-04'});
 const right=act(d,{type:'addSeriesEpisode',titleId,seasonId,number:6});
 const joined=merge(left.data,right.data);assert.ok(validateVaultPayload(joined));assert.deepEqual(joined,merge(right.data,left.data));
 assert.equal(seriesEpisodes(joined,titleId).length,7);
 const other=act(d,{type:'addSeriesEpisode',titleId,seasonId,number:5});assert.throws(()=>merge(left.data,other.data));
 const w=act(left.data,{type:'logEpisodes',titleId,episodeIds:[ids[0]],timeZone:'UTC'});
 const recovered=reconcilePayload(w.data,d,{operation:'restore'});assert.equal(recovered.watchRecords.length,1);assert.equal(recovered.episodes.length,6);assert.ok(validateVaultPayload(recovered));
});
test('explicit historical day and correction preserve episode identity and unknown versus actual duration',()=>{
 const {d,titleId,ids}=fixture();const a=act(d,{type:'logEpisodes',titleId,episodeIds:[ids[0]],day:'2026-11-15',timeZone:'Europe/Amsterdam',durationMinutes:47,durationSource:'actual'});
 const b=act(a.data,{type:'correctEpisodeWatch',recordId:a.watchIds[0],day:null,durationMinutes:null});
 assert.equal(b.data.watchRecords[0].episodeId,ids[0]);assert.equal(b.data.watchRecords[0].datePrecision,'unknown');assert.equal(b.data.watchRecords[0].durationSource,'unknown');
 assert.equal(a.data.watchRecords[0].effectiveAt,'2026-11-15');assert.ok(validateVaultPayload(b.data));
 assert.throws(()=>act(d,{type:'logEpisodes',titleId,episodeIds:[ids[0]],day:'2026-12-05',timeZone:'UTC'}));
 assert.equal(localDay(Date.parse('2026-12-03T23:30:00Z'),'Europe/Amsterdam'),'2026-12-04');
});
test('legacy catalog is retained without fictional origins; new episodes can be appended',()=>{
 const {d,titleId,seasonId}=fixture(),legacy=structuredClone(d);
 const remove=new Set(legacy.events.filter(e=>['seasonAdded','episodeAdded'].includes(e.kind)).map(e=>e.id)),byId=new Map(legacy.events.map(e=>[e.id,e]));
 const parents=id=>remove.has(id)?byId.get(id).parentEventIds.flatMap(parents):[id];
 legacy.events=legacy.events.filter(e=>!remove.has(e.id));for(const e of legacy.events)e.parentEventIds=[...new Set(e.parentEventIds.flatMap(parents))].sort();
 for(const x of [...legacy.seasons,...legacy.episodes])delete x.catalogVersion;
 assert.ok(validateVaultPayload(legacy));const r=act(legacy,{type:'addSeriesEpisode',titleId,seasonId,number:5});
 assert.equal(r.data.events.filter(e=>e.kind==='episodeAdded').length,1);assert.equal(r.data.episodes[0].catalogVersion,undefined);assert.ok(validateVaultPayload(r.data));
});
test('serialized adapter submits a batch once and refuses an unresolved storage failure',async()=>{
 const {d,titleId,ids}=fixture();let data=d,calls=0,pending=false;
 const ctx={getStorageStatus:()=>({pending}),update:async fn=>{calls++;data=fn(data);}};
 await executeSeriesAction(ctx,{type:'logEpisodes',titleId,episodeIds:[ids[0],ids[1]],timeZone:'UTC'});
 assert.equal(calls,1);assert.equal(data.watchRecords.length,2);const before=data;pending=true;
 await assert.rejects(executeSeriesAction(ctx,{type:'logEpisodes',titleId,episodeIds:[ids[3]],timeZone:'UTC'}),/opslagfout/);assert.equal(data,before);
});
test('round selection and open conflicts do not expose an authoritative next episode',()=>{
 const {d,titleId,ids}=fixture();const a=act(d,{type:'startSeriesCycle',titleId});
 const x=act(a.data,{type:'logEpisodes',titleId,episodeIds:[ids[0]],timeZone:'UTC'}),y=act(a.data,{type:'logEpisodes',titleId,episodeIds:[ids[0]],timeZone:'UTC'},1);
 const joined=merge(x.data,y.data);assert.ok(validateVaultPayload(joined));const p=seriesProgress(joined,titleId,{day});assert.equal(p.conflict,true);assert.equal(p.watchedKnown,null);assert.equal(p.nextEpisodeId,null);
 const closed=applyCommand(x.data,{type:'completeCycle',cycleId:a.entityId},{now:now+1}).data;
 assert.throws(()=>act(closed,{type:'logEpisodes',titleId,episodeIds:[ids[1]],timeZone:'UTC'}),/nieuwe kijkronde/);
 const second=act(closed,{type:'startSeriesCycle',titleId},2);assert.equal(seriesProgress(second.data,titleId,{day}).watchedKnown,0);assert.equal(seriesProgress(second.data,titleId,{day,cycleId:a.entityId}).watchedKnown,1);
});

test('stale UI cannot silently register against a different active round',()=>{
 const {d,titleId,ids}=fixture();const a=act(d,{type:'startSeriesCycle',titleId});assert.throws(()=>act(a.data,{type:'logEpisodes',titleId,episodeIds:[ids[0]],cycleId:null,timeZone:'UTC'}),/kijkronde is gewijzigd/);
 assert.equal(act(a.data,{type:'logEpisodes',titleId,episodeIds:[ids[0]],cycleId:a.entityId,timeZone:'UTC'}).watchIds.length,1);
});
