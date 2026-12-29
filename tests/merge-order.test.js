// Stored lists keep the order of merge(), so a sync without news returns
// exactly what the screen shows. Compared in order, as Core does.
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge,inMergeOrder,validatePayload} from '../js/data/foundation.js';
import {COLLECTIONS} from '../js/data/schema.js';
import {applyCommand} from '../js/domain/mutations.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
// app.js sets the theme while loading; that is all it needs of a page here.
globalThis.document={documentElement:{dataset:{}}};
const {app}=await import('../js/app.js');
const ids=d=>Object.fromEntries(COLLECTIONS.map(k=>[k,d[k].map(r=>r.id)]));
const inOrder=d=>COLLECTIONS.every(k=>d[k].every((r,i,xs)=>i===0||xs[i-1].id<r.id));
const at=Date.parse('2026-12-20T10:00:00.000Z');
// Descending identities: every new record belongs in front of the earlier ones.
function library(){
 let n=900,d=initialData(),now=at;
 const run=c=>{now+=1000;const x=applyCommand(d,c,{now,makeIdentity:t=>({id:'10000000-0000-4000-8000-000000000'+(n--),createdAt:t,updatedAt:t})});d=x.data;return x.entityId;};
 run({type:'initializeHistory'});
 const film=run({type:'addTitle',mediaType:'movie',title:'Synthetische film'}),serie=run({type:'addTitle',mediaType:'series',title:'Synthetische serie'});
 for(const titleId of [film,serie]){run({type:'setStatus',titleId,status:'inProgress'});run({type:'setRating',titleId,score:7});}
 for(const number of [1,2]){const seasonId=run({type:'addSeason',titleId:serie,number,special:false});for(const e of [1,2])run({type:'addEpisode',seasonId,number:e});}
 for(const titleId of [film,serie])run({type:'startCycle',titleId});
 for(const c of d.watchCycles.filter(c=>c.titleId===film)){run({type:'recordWatch',cycleId:c.id});run({type:'recordWatch',cycleId:c.id});}
 for(const name of ['A','B']){const collectionId=run({type:'addCollection',name});run({type:'addCollectionMember',collectionId,titleId:film});run({type:'addService',name,region:'NL',subscription:true});}
 run({type:'markHistoryGap'});return d;
}
test('merge order: the same records and content, in the order that merge returns',()=>{
 const d=library(),before=structuredClone(d);assert.ok(!inOrder(d));
 for(const k of COLLECTIONS)if(k!=='historyConflicts')assert.ok(d[k].length>1,k);
 const x=inMergeOrder(d);assert.ok(inOrder(x));assert.ok(validateVaultPayload(x));assert.deepEqual(d,before,'input is not changed');
 for(const k of COLLECTIONS)assert.deepEqual(new Set(x[k].map(r=>JSON.stringify(r))),new Set(d[k].map(r=>JSON.stringify(r))));
 assert.deepEqual(merge(x,x),x);assert.deepEqual(merge(x,d),x);assert.deepEqual(ids(merge(d,d)),ids(x));
 assert.equal(inMergeOrder(x),x,'nothing to move: the same object');
});
test('merge order: sync bookkeeping and unusable input pass through',()=>{
 const d={...library(),__pwaSync:{version:1,devices:{},deletions:{}}};assert.equal(inMergeOrder(d).__pwaSync,d.__pwaSync);
 assert.equal(inMergeOrder(null),null);assert.deepEqual(inMergeOrder({}),{});
});
test('merge order: opening a vault with another order rewrites it once',()=>{
 const d=library(),opened=app.migrate(d);assert.ok(inOrder(opened)&&validatePayload(opened));
 assert.equal(JSON.stringify(app.migrate(opened)),JSON.stringify(opened),'Core sees no change at the next opening');
});
test('merge order: a screen that writes through its context stores that order',async()=>{
 // Any screen gets this context; the mutator may return or edit the draft.
 let stored=null,given;const root={replaceChildren(){throw Error('stop');},querySelector:()=>null};
 const core=Object.freeze({get data(){return library();},get screen(){given??=this;return 'stop';},update:async mutator=>{const draft=library();stored=(await mutator(draft))??draft;return stored;}});
 try{app.render(root,core);}catch{/* no DOM here */}
 assert.notEqual(given,undefined);assert.notEqual(given,core,'screens do not get the Core context itself');
 await given.update(d=>structuredClone(d));assert.ok(inOrder(stored));stored=null;
 await given.update(d=>{d.mediaTitles[0].notes='x';});assert.ok(inOrder(stored)&&stored.mediaTitles.some(t=>t.notes==='x'));
 await assert.rejects(given.update(()=>{throw Error('refused');}),/refused/);
});
