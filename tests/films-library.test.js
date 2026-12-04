import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge,reconcilePayload} from '../js/data/foundation.js';
import {applyFilmAction,executeFilmAction,listFilms,matchingFilms} from '../js/domain/films.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
const at=Date.parse('2026-12-01T10:00:00.000Z');
function add(d=initialData(),title='Film A'){return applyFilmAction(d,{type:'addMovie',title},{now:at});}
const act=(d,c,offset=1)=>applyFilmAction(d,c,{now:at+offset}).data;
test('first film creates explicit empty baseline in same transaction; duplicate confirmation and logical restore',()=>{
 const a=add();assert.equal(a.data.historyCheckpoints.length,1);assert.equal(a.data.events.length,2);
 assert.equal(matchingFilms(a.data,' film  a ').length,1);assert.throws(()=>add(a.data,'film A'),/bestaat al/);
 const removed=act(a.data,{type:'removeMovie',titleId:a.entityId});assert.equal(listFilms(removed).length,0);assert.equal(listFilms(removed,{removed:true}).length,1);assert.throws(()=>add(removed,'FILM A'));
 const restored=act(removed,{type:'restoreMovie',titleId:a.entityId},2);assert.equal(listFilms(restored).length,1);assert.deepEqual(restored.events.slice(0,a.data.events.length),a.data.events);
});
test('details contain only field markers in event and merge causally with older backup',()=>{
 const a=add(),c={type:'editMovie',titleId:a.entityId,title:'New title',notes:'private note',favorite:true};
 const b=act(a.data,c);assert.deepEqual(b.events.at(-1).payload,{fields:['favorite','notes','title']});assert.ok(!JSON.stringify(b.events).includes('private note'));assert.equal(validateVaultPayload(b),true);
 assert.deepEqual(merge(a.data,b),merge(b,a.data));assert.equal(reconcilePayload(b,a.data,{operation:'restore'}).mediaTitles[0].notes,'private note');
});
test('independent detail fields merge; conflicting same field fails closed',()=>{
 const a=add(),t=a.entityId,left=act(a.data,{type:'editMovie',titleId:t,title:'Renamed',notes:'',favorite:false}),right=act(a.data,{type:'editMovie',titleId:t,title:'Film A',notes:'new note',favorite:true});
 const x=merge(left,right);assert.equal(x.mediaTitles[0].title,'Renamed');assert.equal(x.mediaTitles[0].notes,'new note');assert.equal(x.mediaTitles[0].favorite,true);assert.ok(validateVaultPayload(x));assert.deepEqual(x,merge(right,left));
 const other=act(a.data,{type:'editMovie',titleId:t,title:'Different',notes:'',favorite:false});assert.throws(()=>merge(left,other),/concurrentDetail/);
});
test('film viewing creates one atomic completed round, rewatch distinct and duration unknown not zero',()=>{
 const a=add(),c={type:'logMovieWatch',titleId:a.entityId,day:null,durationMinutes:null};const b=act(a.data,c),d=act(b,{...c,day:'2026-12-01',timeZone:'Europe/Amsterdam',durationMinutes:80,durationSource:'actual'},2);
 assert.equal(d.watchCycles.length,2);assert.equal(d.watchRecords.length,2);assert.ok(d.watchCycles.every(c=>c.status==='completed'));assert.equal(d.watchRecords[0].durationMinutes,null);assert.equal(d.mediaTitles[0].status,'watched');assert.equal(validateVaultPayload(d),true);assert.deepEqual(d.events.slice(0,b.events.length),b.events);
});
test('invalid film action never changes original snapshot; zero rating and filters work',()=>{
 const a=add(),before=structuredClone(a.data);assert.throws(()=>act(a.data,{type:'logMovieWatch',titleId:a.entityId,day:'2026-02-30'}));assert.deepEqual(a.data,before);
 const b=act(a.data,{type:'setMovieRating',titleId:a.entityId,score:0});assert.equal(b.ratings[0].score,0);assert.equal(listFilms(b,{query:'FILM',status:'backlog',sort:'rating'}).length,1);assert.equal(listFilms(b,{favorite:true}).length,0);
});
test('UI film action performs exactly one ctx.update even for composed viewing',async()=>{
 const a=add();let d=a.data,n=0;const ctx={getStorageStatus:()=>({pending:false}),update:async fn=>{n++;d=fn(d);}};
 await executeFilmAction(ctx,{type:'logMovieWatch',titleId:a.entityId,day:null,durationMinutes:null});assert.equal(n,1);assert.equal(d.watchRecords.length,1);assert.equal(d.watchCycles[0].status,'completed');assert.ok(validateVaultPayload(d));
});
