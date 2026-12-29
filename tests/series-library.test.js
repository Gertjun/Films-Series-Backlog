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

function completeFixture(){
 const a=act(initialData(),{type:'addSeries',title:'D16 fixture'}),titleId=a.entityId;
 const s=act(a.data,{type:'addSeriesSeason',titleId,number:1,special:false}),seasonId=s.entityId;
 const e=act(s.data,{type:'addSeriesEpisode',titleId,seasonId,number:1,releaseDay:'2026-11-01'});
 const watched=act(e.data,{type:'logEpisodes',titleId,episodeIds:[e.entityId],timeZone:'UTC'});
 const ended=act(watched.data,{type:'setSeriesLifecycle',titleId,state:'ended'});
 const confirmed=act(ended.data,{type:'confirmSeriesCatalog',titleId,timeZone:'UTC',confirm:true});
 return {d:confirmed.data,titleId,seasonId,episodeId:e.entityId,cycleId:watched.entityId,watchId:watched.watchIds[0],beforeConfirm:ended.data};
}
test('D16 explicit observation and completion, later addition invalidates current completeness without erasing old evidence',()=>{
 const {d,titleId,seasonId,cycleId,beforeConfirm}=completeFixture();
 const p=seriesProgress(d,titleId,{day});assert.equal(p.percent,100);assert.equal(p.catalogComplete,true);
 assert.equal(seriesProgress(beforeConfirm,titleId,{day}).percent,null);
 assert.throws(()=>act(beforeConfirm,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true}));
 const done=act(d,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true});
 assert.equal(done.data.watchCycles[0].status,'completed');assert.ok(validateVaultPayload(done.data));
 const completion=done.data.events.find(e=>e.kind==='seriesCycleCompleted');assert.equal(completion.payload.episodeIds.length,1);
 const later=act(done.data,{type:'addSeriesEpisode',titleId,seasonId,number:2,releaseDay:'2026-12-01'});
 assert.ok(validateVaultPayload(later.data));assert.equal(seriesProgress(later.data,titleId,{day}).percent,null);
 assert.equal(seriesProgress(later.data,titleId,{day}).nextEpisodeId,later.entityId);
 const resumed=act(later.data,{type:'reopenSeriesCycle',titleId,cycleId,confirm:true});
 assert.equal(resumed.entityId,cycleId);assert.equal(resumed.data.watchCycles.length,1);assert.equal(resumed.data.watchCycles[0].status,'active');
 const watch=act(resumed.data,{type:'logEpisodes',titleId,cycleId,episodeIds:[later.entityId],timeZone:'UTC'});
 assert.equal(seriesProgress(watch.data,titleId,{day}).watchedKnown,2);assert.ok(validateVaultPayload(watch.data));assert.deepEqual(watch.data.events.find(e=>e.id===completion.id),completion);
 const restored=reconcilePayload(watch.data,done.data,{operation:'restore'});assert.equal(restored.watchCycles[0].status,'active');assert.equal(restored.watchRecords.length,2);
});
test('D16 ongoing series remains active; day expiration and future/unknown episodes fail closed',()=>{
 const {d,titleId,cycleId,seasonId}=completeFixture(),ongoing=act(d,{type:'setSeriesLifecycle',titleId,state:'ongoing'});
 assert.equal(seriesProgress(ongoing.data,titleId,{day}).upToDate,true);
 assert.equal(seriesProgress(ongoing.data,titleId,{day:'2026-12-05'}).percent,null);
 assert.throws(()=>act(ongoing.data,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true}));
 const future=act(d,{type:'addSeriesEpisode',titleId,seasonId,number:2,releaseDay:'2027-01-01'});
 const confirmed=act(future.data,{type:'confirmSeriesCatalog',titleId,timeZone:'UTC',confirm:true});
 assert.throws(()=>act(confirmed.data,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true}));
 const unknown=act(d,{type:'addSeriesEpisode',titleId,seasonId,number:2});
 assert.throws(()=>act(unknown.data,{type:'confirmSeriesCatalog',titleId,timeZone:'UTC',confirm:true}));
});
test('D16 forged observation/completion fails audit, historic correction leaves old completion evidence intact',()=>{
 const {d,titleId,cycleId,watchId}=completeFixture(),forged=structuredClone(d);
 forged.events.find(e=>e.kind==='seriesCatalogConfirmed').payload.episodeIds=[];assert.equal(validateVaultPayload(forged),false);
 const done=act(d,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true});
 const fake=structuredClone(done.data);fake.events.find(e=>e.kind==='seriesCycleCompleted').payload.catalogEventId=fake.events[0].id;assert.equal(validateVaultPayload(fake),false);
 const corrected=act(done.data,{type:'voidEpisodeWatch',recordId:watchId});
 assert.ok(validateVaultPayload(corrected.data));assert.equal(seriesProgress(corrected.data,titleId,{day}).watchedKnown,0);
 assert.equal(corrected.data.watchCycles[0].status,'completed'); // prior completion is a recorded fact, not current progress.
});
test('D16 concurrent catalog additions invalidate observation and concurrent cycle transition is refused',()=>{
 const {d,titleId,cycleId,seasonId,beforeConfirm}=completeFixture();
 const left=act(beforeConfirm,{type:'addSeriesEpisode',titleId,seasonId,number:2,releaseDay:'2026-12-01'});
 const joined=merge(left.data,d);assert.ok(validateVaultPayload(joined));assert.equal(seriesProgress(joined,titleId,{day}).catalogComplete,false);
 const done=act(d,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true});
 const other=act(d,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true},1);
 assert.throws(()=>merge(done.data,other.data));
 const ongoing=act(d,{type:'setSeriesLifecycle',titleId,state:'ongoing'}),unknown=act(d,{type:'setSeriesLifecycle',titleId,state:'unknown'});
 const conflict=merge(ongoing.data,unknown.data);assert.ok(validateVaultPayload(conflict));assert.equal(seriesProgress(conflict,titleId,{day}).conflict,true);
 const resolved=act(conflict,{type:'setSeriesLifecycle',titleId,state:'ended'});assert.equal(seriesProgress(resolved.data,titleId,{day}).conflict,false);
});

test('D16 catalog correction preserves origin and viewing duration, archive and restore preserve UUID',()=>{
 const {d,titleId,seasonId,episodeId,cycleId}=completeFixture();
 const done=act(d,{type:'completeSeriesCycle',titleId,cycleId,timeZone:'UTC',confirm:true});
 const correction=act(done.data,{type:'correctSeriesEpisode',titleId,episodeId,number:2,releaseDay:'2026-10-01',runtimeMinutes:75,label:'Private corrected label'});
 assert.ok(validateVaultPayload(correction.data));assert.equal(correction.entityId,episodeId);assert.deepEqual(correction.data.watchRecords,done.data.watchRecords);
 assert.deepEqual(correction.data.events.slice(0,done.data.events.length),done.data.events);assert.equal(JSON.stringify(correction.data.events).includes('Private corrected label'),false);
 assert.equal(seriesProgress(correction.data,titleId,{day}).catalogComplete,false);
 const archive=act(correction.data,{type:'correctSeriesEpisode',titleId,episodeId,archived:true});
 assert.equal(seriesProgress(archive.data,titleId,{day}).knownAired,0);assert.equal(archive.data.watchRecords.length,1);
 const restored=act(archive.data,{type:'correctSeriesEpisode',titleId,episodeId,archived:false});assert.equal(seriesProgress(restored.data,titleId,{day}).watchedKnown,1);
 const seasonArchive=act(restored.data,{type:'correctSeriesSeason',titleId,seasonId,archived:true});
 assert.equal(seriesProgress(seasonArchive.data,titleId,{day}).knownAired,0);assert.equal(seasonArchive.data.watchRecords.length,1);
 assert.throws(()=>act(seasonArchive.data,{type:'addSeriesEpisode',titleId,seasonId,number:3}));
 const recovered=reconcilePayload(restored.data,done.data,{operation:'restore'});assert.equal(recovered.episodes[0].runtimeMinutes,75);assert.equal(recovered.episodes[0].id,episodeId);assert.ok(validateVaultPayload(recovered));
 const forged=structuredClone(restored.data);forged.episodes[0].runtimeMinutes=99;assert.equal(validateVaultPayload(forged),false);
});
test('D16 concurrent catalog edits to one UUID fail closed; edits of different records combine',()=>{
 const {d,titleId,seasonId,episodeId}=completeFixture();
 const x=act(d,{type:'correctSeriesEpisode',titleId,episodeId,runtimeMinutes:75}),y=act(d,{type:'correctSeriesEpisode',titleId,episodeId,runtimeMinutes:80});
 assert.throws(()=>merge(x.data,y.data),/concurrentCatalog/);
 const z=act(d,{type:'correctSeriesSeason',titleId,seasonId,label:'New season'});
 const joined=merge(x.data,z.data);assert.ok(validateVaultPayload(joined));assert.equal(joined.episodes[0].runtimeMinutes,75);assert.equal(joined.seasons[0].label,'New season');assert.deepEqual(joined,merge(z.data,x.data));
});
test('legacy catalog explicit observation is not fictional origin and survives old restore',()=>{
 const {d,titleId,episodeId,seasonId}=completeFixture();
 // Construct an actual legacy observation shape by stripping catalog-origin events
 // from a pre-confirmation synthetic fixture; no historical claims are added.
 const legacy=structuredClone(d);
 const remove=new Set(legacy.events.filter(e=>['seasonAdded','episodeAdded','seriesCatalogConfirmed','seriesLifecycleChanged'].includes(e.kind)).map(e=>e.id)),by=new Map(legacy.events.map(e=>[e.id,e]));
 const parents=id=>remove.has(id)?by.get(id).parentEventIds.flatMap(parents):[id];
 legacy.events=legacy.events.filter(e=>!remove.has(e.id));for(const e of legacy.events)e.parentEventIds=[...new Set(e.parentEventIds.flatMap(parents))].sort();
 for(const x of [...legacy.seasons,...legacy.episodes])delete x.catalogVersion;
 assert.ok(validateVaultPayload(legacy));assert.throws(()=>act(legacy,{type:'confirmSeriesCatalog',titleId,timeZone:'UTC',confirm:true}));
 const observed=act(legacy,{type:'observeLegacyCatalog',titleId,confirm:true},1);assert.ok(validateVaultPayload(observed.data));
 assert.deepEqual(observed.data.events.slice(0,legacy.events.length),legacy.events);assert.equal(observed.data.events.at(-1).kind,'episodeObserved');
 assert.equal(observed.data.events.filter(e=>e.kind==='episodeAdded').length,0);
 const recovered=reconcilePayload(observed.data,legacy,{operation:'restore'});assert.ok(validateVaultPayload(recovered));assert.equal(recovered.episodes[0].id,episodeId);assert.equal(recovered.seasons[0].id,seasonId);
 const confirmed=act(recovered,{type:'confirmSeriesCatalog',titleId,timeZone:'UTC',confirm:true},2);assert.equal(seriesProgress(confirmed.data,titleId,{day}).percent,100);
});
test('series metadata and collections use common causal title and membership contracts',()=>{
 const {d,titleId}=completeFixture(),a=act(d,{type:'editSeriesMetadata',titleId,metadata:{originalTitle:'Original fixture',genres:['Drama'],releaseYear:2020}});
 const b=act(a.data,{type:'addSeriesToCollection',titleId,name:'Mixed fixture'}),collectionId=b.data.collections[0].id;
 assert.ok(validateVaultPayload(b.data));assert.equal(b.data.mediaTitles[0].releaseYear,2020);assert.equal(b.data.collectionMembers[0].titleId,titleId);
 const c=act(b.data,{type:'removeSeriesFromCollection',titleId,collectionId});assert.equal(c.data.collectionMembers[0].active,false);assert.equal(c.data.watchRecords.length,1);
});
test('undoing a fresh viewing takes back the viewing and the status in one write, or neither',async()=>{
 const {d,titleId,ids}=fixture(),log=act(d,{type:'logEpisodes',titleId,episodeIds:[ids[0]],day,useRuntime:true},10);
 const status=x=>x.mediaTitles.find(t=>t.id===titleId).status,undo={type:'undoEpisodeWatch',recordId:log.watchIds[0],previousStatus:'backlog'};
 assert.equal(status(log.data),'inProgress');
 const back=act(log.data,undo,20);assert.ok(validateVaultPayload(back.data));
 assert.equal(status(back.data),'backlog');assert.equal(back.data.watchRecords[0].voided,true);
 // Nothing is erased: every earlier event stays, and so does the started round.
 for(const e of log.data.events)assert.deepEqual(back.data.events.find(x=>x.id===e.id),e);
 assert.equal(back.data.watchCycles.filter(c=>c.status==='active').length,1);
 const again=act(back.data,{type:'logEpisodes',titleId,episodeIds:[ids[0]],day},30);assert.equal(again.data.watchCycles.length,1);
 // A status that the user or another device changed in the meantime is kept.
 const paused=act(log.data,{type:'setSeriesStatus',titleId,status:'paused'},20);assert.equal(status(act(paused.data,undo,30).data),'paused');
 // An invalid second half refuses the whole action.
 const before=structuredClone(log.data);assert.throws(()=>act(log.data,{...undo,previousStatus:'unknown'},20));assert.deepEqual(log.data,before);
 let writes=0,stored=log.data;const ctx={getStorageStatus:()=>({}),update:async f=>{writes++;stored=await f(structuredClone(stored));}};
 await executeSeriesAction(ctx,undo);assert.equal(writes,1);assert.equal(status(stored),'backlog');
});
