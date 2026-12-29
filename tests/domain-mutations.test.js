import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCommand,executeCommand} from '../js/domain/mutations.js';
import {initialData,validatePayload,reconcilePayload} from '../js/data/foundation.js';
import {createVault} from '../js/core/vault-factory.js';
const at=Date.parse('2026-12-01T10:00:00.000Z');
function session(){let data=initialData(),i=0;const cmd=(type,fields={},now=at)=>{const previous=structuredClone(data),result=applyCommand(data,{type,...fields},{now,makeIdentity:n=>({id:'00000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});assert.deepEqual(data,previous);assert.equal(validatePayload(result.data),true);assert.deepEqual(result.data.events.slice(0,previous.events.length),previous.events);data=result.data;return result;};return {cmd,get data(){return data}};}
function movie(s){return s.cmd('addTitle',{mediaType:'movie',title:'Synthetic film'}).entityId;}
test('title addition, status, priority, remove and restore append immutable events',()=>{
 const s=session(),id=movie(s);s.cmd('setStatus',{titleId:id,status:'inProgress'},at-100);s.cmd('setPriority',{titleId:id,priority:4});s.cmd('removeTitle',{titleId:id});s.cmd('restoreTitle',{titleId:id});
 assert.deepEqual(s.data.events.map(e=>e.kind),['titleAdded','statusChanged','priorityChanged','titleRemoved','titleRestored']);assert.equal(s.data.events[1].parentEventIds[0],s.data.events[0].id);assert.equal(s.data.mediaTitles[0].updatedAt,at);assert.equal(s.data.mediaTitles[0].removedAt,null);
 assert.equal(s.cmd('setPriority',{titleId:id,priority:4}).changed,false);assert.equal(s.data.events.length,5);
});
test('series catalog, episode identity, two watch cycles and unknown duration',()=>{
 const s=session(),t=s.cmd('addTitle',{mediaType:'series',title:'Synthetic series'}).entityId,se=s.cmd('addSeason',{titleId:t,number:1,special:false}).entityId,ep=s.cmd('addEpisode',{seasonId:se,number:1,runtimeMinutes:45}).entityId;
 const c1=s.cmd('startCycle',{titleId:t}).entityId,w1=s.cmd('recordWatch',{cycleId:c1,episodeId:ep}).entityId;
 s.cmd('completeCycle',{cycleId:c1});const c2=s.cmd('startCycle',{titleId:t}).entityId,w2=s.cmd('recordWatch',{cycleId:c2,episodeId:ep,durationMinutes:45,durationSource:'estimate'}).entityId;
 assert.notEqual(w1,w2);assert.equal(s.data.watchRecords[0].effectiveAt,null);assert.equal(s.data.watchRecords[0].durationMinutes,null);assert.equal(s.data.watchCycles[1].number,2);assert.equal(s.data.watchRecords[0].cycleId,c1);
 assert.ok(s.data.events.filter(e=>e.kind==='availabilitySetChanged').every(e=>e.payload.complete===false&&e.payload.knownAiredRegularEpisodes===null));
});
test('correction preserves original event; intervening status and rating do not break causality; void is compensating',()=>{
 const s=session(),t=movie(s),c=s.cmd('startCycle',{titleId:t}).entityId,w=s.cmd('recordWatch',{cycleId:c,durationMinutes:90,durationSource:'estimate'}).entityId;
 const original=structuredClone(s.data.events.at(-1));s.cmd('setStatus',{titleId:t,status:'watched'});s.cmd('correctWatch',{recordId:w,effectiveAt:'2026-11-30',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:85,durationSource:'actual'});const corrected=s.data.events.at(-1);
 s.cmd('setRating',{titleId:t,score:0});s.cmd('voidWatch',{recordId:w});
 assert.deepEqual(s.data.events.find(e=>e.id===original.id),original);assert.equal(corrected.kind,'watchCorrected');assert.equal(corrected.payload.durationMinutes,85);assert.equal(s.data.events.at(-1).payload.targetEventId,corrected.id);assert.equal(s.data.watchRecords[0].voided,true);assert.equal(s.data.ratings[0].score,0);assert.throws(()=>s.cmd('correctWatch',{recordId:w,durationMinutes:10}));
});
test('ratings retain null versus zero and no-op does not append event',()=>{
 const s=session(),t=movie(s);const r=s.cmd('setRating',{titleId:t,score:null}).entityId;
 assert.equal(s.cmd('setRating',{titleId:t,score:0}).entityId,r);assert.equal(s.cmd('setRating',{titleId:t,score:0}).changed,false);assert.deepEqual(s.data.events.filter(e=>e.kind==='ratingChanged').map(e=>e.payload.score),[null,0]);
});
test('collection membership events and service setup do not invent viewing events',()=>{
 const s=session(),t=movie(s),c=s.cmd('addCollection',{name:'Fixture'}).entityId;
 s.cmd('addCollectionMember',{collectionId:c,titleId:t});assert.equal(s.cmd('addCollectionMember',{collectionId:c,titleId:t}).changed,false);s.cmd('addService',{name:'Fixture service',region:'NL',subscription:true});assert.deepEqual(s.data.events.map(e=>e.kind),['titleAdded','collectionCreated','collectionMembershipChanged','serviceCreated']);
});
test('invalid commands do not change original records/events',()=>{
 const s=session(),t=movie(s),cycle=s.cmd('startCycle',{titleId:t}).entityId,before=structuredClone(s.data);
 for(const command of [{type:'startCycle',titleId:t},{type:'recordWatch',cycleId:cycle,episodeId:t},{type:'setRating',titleId:t,score:9.1},{type:'setStatus',titleId:t,status:'unknown'},{type:'addTitle',mediaType:'movie',title:'',token:'bad'},{type:'voidWatch',recordId:t},{type:'setPriority',titleId:t,priority:10},{type:'unknown'}]){assert.throws(()=>applyCommand(s.data,command,{now:at}));assert.deepEqual(s.data,before);}
});
test('generated event IDs never overwrite an existing identity',()=>{
 const s=session(),t=movie(s),before=structuredClone(s.data);
 assert.throws(()=>applyCommand(s.data,{type:'setStatus',titleId:t,status:'watched'},{now:at,makeIdentity:n=>({id:t,createdAt:n,updatedAt:n})}));assert.deepEqual(s.data,before);
});
test('adapter invokes exactly one Core update, propagates rejection, blocks pending writes',async()=>{
 let data=initialData(),calls=0,pending=false,fail=false;
 const ctx={getStorageStatus:()=>({pending}),update:async fn=>{calls++;const next=fn(structuredClone(data));if(fail)throw Error('fixture write failed');data=next;}};
 const r=await executeCommand(ctx,{type:'addTitle',mediaType:'movie',title:'Fixture'});assert.equal(calls,1);assert.equal(data.events[0].entityId,r.entityId);
 const before=structuredClone(data);fail=true;await assert.rejects(executeCommand(ctx,{type:'setStatus',titleId:r.entityId,status:'watched'}),/fixture write failed/);assert.deepEqual(data,before);
 pending=true;await assert.rejects(executeCommand(ctx,{type:'setStatus',titleId:r.entityId,status:'watched'}),/opslagfout/);assert.deepEqual(data,before);
});
test('real encrypted vault writes one snapshot; write failure remains pending and retry persists same event once',async()=>{
 const values=new Map();let fail=false;
 const storage={get length(){return values.size},key:i=>[...values.keys()][i]??null,getItem:k=>values.get(k)??null,setItem:(k,v)=>{if(fail&&k.endsWith(':vault'))throw Error('fixture quota');values.set(k,String(v));},removeItem:k=>values.delete(k)};
 const v=createVault({storage,storagePrefix:'films-domain-mutation',kdfIterations:100000,validatePayload,reconcilePayload});
 const ctx={getStorageStatus:()=>v.getStorageStatus(),update:async fn=>v.setData(fn(v.getData()))};
 try{const pw='synthetic films mutation password';await v.create(pw,initialData());const r=await executeCommand(ctx,{type:'addTitle',mediaType:'movie',title:'Fixture'});assert.equal(v.getData().events.length,1);const before=v.getRevision();fail=true;await assert.rejects(executeCommand(ctx,{type:'setStatus',titleId:r.entityId,status:'watched'}));assert.equal(v.getStorageStatus().pending,true);const pending=v.getData();assert.equal(v.getRevision(),before+1);assert.equal(pending.events.length,2);await assert.rejects(executeCommand(ctx,{type:'setPriority',titleId:r.entityId,priority:1}),/opslagfout/);assert.deepEqual(v.getData(),pending);fail=false;await v.retryFlush();v.lock();await v.unlockWithPassword(pw);assert.deepEqual(v.getData(),pending);}finally{fail=false;await v.dispose();}
});
