import test from 'node:test';
import assert from 'node:assert/strict';
import {APP_ID,SCHEMA,COLLECTIONS,newIdentity} from '../js/data/schema.js';
import {initialData,migrate,merge,reconcilePayload,validatePayload,getMutationTimestamp} from '../js/data/foundation.js';
import {createVault,PayloadValidationError} from '../js/core/vault-factory.js';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const now=Date.parse('2026-12-01T10:00:00.000Z');
const base=n=>({id:id(n),createdAt:now,updatedAt:now});
const event=(n,kind,aggregateId,entityId,extra={})=>({...base(n),eventVersion:1,kind,aggregateId,entityId,watchCycleId:null,parentEventIds:[],recordedAt:new Date(now).toISOString(),effectiveAt:null,datePrecision:'unknown',timeZone:null,source:'manual',payload:{},...extra});
function fixture(){
 const d=initialData();
 d.mediaTitles.push({...base(1),type:'movie',title:'Synthetic film',status:'backlog',favorite:false,priority:0,notes:'',externalIds:[{provider:'tmdb',value:'1'}],removedAt:null},{...base(2),type:'series',title:'Synthetic series',status:'inProgress',favorite:true,priority:3,notes:'',externalIds:[{provider:'tmdb',value:'1'}],removedAt:null});
 d.seasons.push({...base(3),titleId:id(2),number:1,label:null,special:false});
 d.episodes.push({...base(4),seasonId:id(3),number:1,label:'Episode',releaseDay:'2024-02-29',runtimeMinutes:45});
 d.watchCycles.push({...base(5),titleId:id(2),number:1,status:'active',startedAt:null,completedAt:null});
 d.streamingServices.push({...base(6),name:'Fixture',region:'NL',subscription:true});
 d.watchRecords.push({...base(7),titleId:id(2),cycleId:id(5),episodeId:id(4),effectiveAt:'2026-12-01',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:45,durationSource:'estimate',serviceId:id(6),voided:false});
 d.ratings.push({...base(8),titleId:id(2),cycleId:null,score:7.5});
 d.collections.push({...base(9),name:'Fixture list'});
 d.collectionMembers.push({...base(10),collectionId:id(9),titleId:id(1)});
 d.events.push(event(11,'titleAdded',id(2),id(2)),event(12,'watchRecorded',id(2),id(7),{watchCycleId:id(5),parentEventIds:[id(11)],payload:{episodeId:id(4),durationMinutes:45,durationSource:'estimate',serviceId:id(6)}}));
 d.historyCheckpoints.push({...base(13),recordedAt:new Date(now).toISOString(),coverage:'unknown',reason:'initial'});
 d.historyConflicts.push({...base(14),kind:'projection',aggregateId:id(2),eventIds:[id(12)],state:'open',resolutionEventId:null});
 return d;
}
test('WP2.1 empty foundation migration is deterministic, isolated and preserves metadata',()=>{
 const legacy={appId:APP_ID,schema:SCHEMA,stage:'foundation',__pwaSync:{version:1,devices:{},deletions:{}}};
 const d=migrate(legacy);assert.equal(d.stage,'domain');assert.equal(validatePayload(d),true);assert.deepEqual(Object.keys(d).filter(k=>COLLECTIONS.includes(k)),COLLECTIONS);assert.ok(COLLECTIONS.every(k=>d[k].length===0));assert.deepEqual(d.__pwaSync,legacy.__pwaSync);assert.notEqual(d.__pwaSync,legacy.__pwaSync);assert.deepEqual(migrate(d),d);assert.equal(getMutationTimestamp(d),null);
 assert.equal(legacy.stage,'foundation');assert.equal(validatePayload({...legacy,items:[]}),false);
});
test('WP2.2 all collections and cross-collection UUID references validate',()=>{const d=fixture();assert.equal(validatePayload(d),true);assert.equal(getMutationTimestamp(d),now);assert.deepEqual(migrate(d),d);const ids=new Set(Array.from({length:100},()=>newIdentity(now).id));assert.equal(ids.size,100);});
const cases=[
 ['cross-app',d=>d.appId='games-backlog'],['future schema',d=>d.schema=2],['unknown field',d=>d.token='forbidden'],['missing collection',d=>delete d.episodes],['invalid UUID',d=>d.mediaTitles[0].id='not-id'],['global duplicate ID',d=>d.collections[0].id=id(1)],['reverse timestamps',d=>d.mediaTitles[0].updatedAt=now-1],['foreign season',d=>d.seasons[0].titleId=id(1)],['missing season',d=>d.episodes[0].seasonId=id(99)],['duplicate episode number',d=>d.episodes.push({...d.episodes[0],id:id(99)})],['duplicate provider identity',d=>d.mediaTitles.push({...d.mediaTitles[0],id:id(99)})],['wrong cycle owner',d=>d.watchCycles[0].titleId=id(1)],['duplicate active cycle',d=>d.watchCycles.push({...d.watchCycles[0],id:id(99),number:2})],['wrong episode',d=>d.watchRecords[0].episodeId=id(99)],['invalid service',d=>d.watchRecords[0].serviceId=id(99)],['invalid date',d=>d.watchRecords[0].effectiveAt='2026-02-30'],['unknown duration mismatch',d=>d.watchRecords[0].durationSource='unknown'],['bad rating',d=>d.ratings[0].score=7.3],['missing collection member',d=>d.collectionMembers[0].collectionId=id(99)],['event mutable',d=>d.events[0].updatedAt=now+1],['event unknown kind',d=>d.events[0].kind='unknown'],['event private payload',d=>d.events[0].payload={token:'bad'}],['missing event parent',d=>d.events[1].parentEventIds=[id(99)]],['cycle',d=>d.events[0].parentEventIds=[id(12)]],['bad checkpoint',d=>d.historyCheckpoints[0].coverage='assumed'],['bad conflict',d=>d.historyConflicts[0].eventIds=[id(99)]],['deletion ledger',d=>d.__pwaSync={version:1,devices:{},deletions:{['events:'+id(11)]:now}}],['tombstone',d=>d.events[0].deleted=true],['sparse collection',d=>d.ratings=Array(1)]
];
for(const [name,mutate] of cases)test('WP2 reject '+name,()=>{const d=fixture();mutate(d);assert.equal(validatePayload(d),false);assert.throws(()=>migrate(d));});
test('structural-only fixture is insufficient for audited restore; sync remains structural',()=>{
 const d=fixture(),r=structuredClone(d);r.mediaTitles.reverse();r.events.reverse();
 const m=merge(d,r);assert.deepEqual(m,merge(r,d));assert.equal(validatePayload(m),true);
 for(const operation of ['force','download']){assert.deepEqual(reconcilePayload(d,r,{operation}),m);assert.equal(validatePayload(reconcilePayload(d,initialData(),{operation})),true);}assert.throws(()=>reconcilePayload(d,r,{operation:'restore'}));assert.throws(()=>reconcilePayload(d,initialData(),{operation:'restore'}));
 assert.equal(validatePayload(merge(d,initialData())),true);assert.equal(d.mediaTitles.length,2);
});
test('old foundation validator rejects new domain form; new app refuses destructive restore before storage change',async()=>{
 const d=fixture(),oldValidator=x=>x.appId===APP_ID&&x.schema===SCHEMA&&x.stage==='foundation'&&Object.keys(x).every(k=>['appId','schema','stage','__pwaSync'].includes(k));
 assert.equal(oldValidator(d),false);
 const values=new Map(),storage={get length(){return values.size},key:i=>[...values.keys()][i]??null,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
 const v=createVault({storage,storagePrefix:'films-domain-test',kdfIterations:100000,validatePayload,reconcilePayload});
 try{const pw='synthetic films domain password';await v.create(pw,initialData());const backup=v.getEnvelope();await v.setData(d);const before=JSON.stringify([...values]),rev=v.getRevision();await assert.rejects(v.restoreBackup(backup,pw),PayloadValidationError);assert.equal(JSON.stringify([...values]),before);assert.equal(v.getRevision(),rev);assert.deepEqual(v.getData(),d);v.lock();await v.unlockWithPassword(pw);assert.deepEqual(v.getData(),d);}finally{await v.dispose();}
});
