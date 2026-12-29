import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge,reconcilePayload} from '../js/data/foundation.js';
import {applyFilmAction,executeFilmAction,listFilms,matchingFilms,filmFacets} from '../js/domain/films.js';
import {backlogAt} from '../js/history/projections.js';
import {applyCommand} from '../js/domain/mutations.js';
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

test('watch correction and cycle rating retain original events and title rating, void remains irreversible',()=>{
 const a=add(),t=a.entityId,b=act(a.data,{type:'logMovieWatch',titleId:t,day:'2026-12-01',timeZone:'Europe/Amsterdam',durationMinutes:80,durationSource:'actual'}),r=b.watchRecords[0];
 const c=act(b,{type:'correctMovieWatch',recordId:r.id,day:'2026-11-30',timeZone:'Europe/Amsterdam',durationMinutes:90,durationSource:'estimate'},2);
 assert.deepEqual(c.events.slice(0,b.events.length),b.events);assert.equal(c.events.at(-1).kind,'watchCorrected');assert.equal(c.watchRecords[0].cycleId,r.cycleId);assert.equal(c.watchRecords[0].effectiveAt,'2026-11-30');
 const d=act(c,{type:'setMovieRating',titleId:t,cycleId:r.cycleId,score:0},3),e=act(d,{type:'setMovieRating',titleId:t,score:7.5},4);
 assert.equal(e.ratings.find(x=>x.cycleId===r.cycleId).score,0);assert.equal(e.ratings.find(x=>x.cycleId===null).score,7.5);
 assert.ok(validateVaultPayload(e));assert.equal(merge(b,e).watchRecords[0].durationMinutes,90);
 const v=act(e,{type:'voidMovieWatch',recordId:r.id},5);assert.throws(()=>act(v,{type:'correctMovieWatch',recordId:r.id,day:null}));assert.deepEqual(v.events.slice(0,e.events.length),e.events);
});
test('collection creation plus membership is one atomic action, idempotent membership, combined filters distinguish zero and unknown',()=>{
 const a=add(),b=add(a.data,'Film B'),t=a.entityId;
 const c=act(b.data,{type:'addMovieToCollection',titleId:t,name:'Synthetic collection'}),id=c.collections[0].id;
 assert.equal(c.collectionMembers.length,1);assert.throws(()=>act(c,{type:'addMovieToCollection',titleId:b.entityId,name:'synthetic collection'}));
 const d=act(c,{type:'addMovieToCollection',titleId:t,collectionId:id},2);assert.equal(d.collectionMembers.length,1);
 const e=act(d,{type:'setMovieRating',titleId:t,score:0},3),g=act(e,{type:'setMoviePriority',titleId:t,priority:3},4);
 assert.deepEqual(listFilms(g,{query:'film',collection:id,priority:'3',rating:'rated'}).map(x=>x.id),[t]);
 assert.deepEqual(listFilms(g,{rating:'unrated'}).map(x=>x.id),[b.entityId]);assert.equal(listFilms(g,{collection:id,rating:'unrated'}).length,0);
 assert.ok(validateVaultPayload(g));assert.equal(reconcilePayload(g,b.data,{operation:'restore'}).collectionMembers.length,1);
});

test('optional manual metadata has causal field markers, aliases, genre/year filters and stable historical runtime estimate',()=>{
 const a=add(),id=a.entityId,b=act(a.data,{type:'editMovieMetadata',titleId:id,metadata:{originalTitle:'Original fixture',alternativeTitles:['Alternate fixture'],genres:['Drama'],releaseYear:2020,runtimeMinutes:100}},1);
 assert.deepEqual(b.events.at(-1).payload.fields,['alternativeTitles','genres','originalTitle','releaseYear','runtimeMinutes']);
 assert.equal(matchingFilms(b,'alternate fixture')[0].id,id);assert.deepEqual(listFilms(b,{query:'original',genre:'genre:drama',year:'2020'}).map(x=>x.id),[id]);
 const w=act(b,{type:'logMovieWatch',titleId:id,day:null,durationMinutes:null},2);
 assert.equal(w.watchRecords[0].durationMinutes,100);assert.equal(w.watchRecords[0].durationSource,'estimate');
 const c=act(w,{type:'editMovieMetadata',titleId:id,metadata:{runtimeMinutes:120}},3);
 assert.equal(c.watchRecords[0].durationMinutes,100);
 const unknown=act(c,{type:'logMovieWatch',titleId:id,day:null,durationMinutes:null,useRuntime:false},4);
 assert.equal(unknown.watchRecords.at(-1).durationMinutes,null);
 const cleared=act(unknown,{type:'editMovieMetadata',titleId:id,metadata:{genres:[],runtimeMinutes:null}},5);
 assert.equal(Object.hasOwn(cleared.mediaTitles[0],'runtimeMinutes'),false);assert.equal(Object.hasOwn(cleared.mediaTitles[0],'genres'),false);
 assert.deepEqual(merge(cleared,c),merge(c,cleared));assert.equal(Object.hasOwn(merge(cleared,c).mediaTitles[0],'runtimeMinutes'),false);
 assert.ok(validateVaultPayload(cleared));const forged=structuredClone(a.data);forged.mediaTitles[0].runtimeMinutes=99;assert.equal(validateVaultPayload(forged),false);
 assert.throws(()=>act(a.data,{type:'editMovieMetadata',titleId:id,metadata:{releaseYear:2020,releaseDay:'2021-01-01'}}));
});
test('independent metadata fields merge causally; conflicting same field and alias duplicate fail closed',()=>{
 const a=add(),id=a.entityId,b=act(a.data,{type:'editMovieMetadata',titleId:id,metadata:{genres:['Drama']}},1),c=act(a.data,{type:'editMovieMetadata',titleId:id,metadata:{runtimeMinutes:90}},2);
 const joined=merge(b,c);assert.deepEqual(joined.mediaTitles[0].genres,['Drama']);assert.equal(joined.mediaTitles[0].runtimeMinutes,90);assert.ok(validateVaultPayload(joined));
 const other=act(a.data,{type:'editMovieMetadata',titleId:id,metadata:{genres:['Comedy']}},3);assert.throws(()=>merge(b,other),/concurrentDetail/);
 const second=add(joined,'Other fixture');assert.throws(()=>act(second.data,{type:'editMovieMetadata',titleId:second.entityId,metadata:{originalTitle:'Film A'}}),/bestaat al/);
});
test('collection removal and re-add preserve identity and events, old restore cannot resurrect removed membership',()=>{
 const a=add(),id=a.entityId,b=act(a.data,{type:'addMovieToCollection',titleId:id,name:'Fixture group'},1),collection=b.collections[0].id,member=b.collectionMembers[0].id;
 const c=act(b,{type:'removeMovieFromCollection',titleId:id,collectionId:collection},2);
 assert.equal(c.collectionMembers[0].active,false);assert.equal(listFilms(c,{collection}).length,0);assert.deepEqual(c.events.slice(0,b.events.length),b.events);
 const restored=reconcilePayload(c,b,{operation:'restore'});assert.equal(restored.collectionMembers[0].active,false);assert.ok(validateVaultPayload(restored));
 const d=act(c,{type:'addMovieToCollection',titleId:id,collectionId:collection},3);assert.equal(d.collectionMembers[0].id,member);assert.equal(d.collectionMembers[0].active,true);assert.equal(listFilms(d,{collection}).length,1);assert.equal(merge(c,d).collectionMembers[0].active,true);
 const forged=structuredClone(c);forged.collectionMembers[0].active=true;assert.equal(validateVaultPayload(forged),false);
 const legacy=structuredClone(b);legacy.events=legacy.events.filter(e=>e.kind!=='collectionCreated'&&e.kind!=='collectionMembershipChanged');delete legacy.collectionMembers[0].active;assert.ok(validateVaultPayload(legacy));
 const removed=act(legacy,{type:'removeMovieFromCollection',titleId:id,collectionId:collection},4);assert.ok(validateVaultPayload(removed));assert.equal(reconcilePayload(removed,legacy,{operation:'restore'}).collectionMembers[0].active,false);
});

test('facet counts ignore own selection and respect other filters including zero rating',()=>{
 const a=add(),b=add(a.data,'Film B'),t=a.entityId;
 const c=act(b.data,{type:'setMovieRating',titleId:t,score:0});
 const d=act(c,{type:'editMovieMetadata',titleId:t,metadata:{genres:['Drama']}},2);
 assert.deepEqual(listFilms(d,{rating:'score:0'}).map(x=>x.id),[t]);
 assert.equal(listFilms(d,{rating:'score:1'}).length,0);
 const facets=filmFacets(d,{rating:'score:0',genre:'genre:drama'});
 assert.equal(facets.rating.get('all'),1);assert.equal(facets.rating.get('score:0'),1);
 assert.equal(facets.genre.get('all'),1);assert.equal(facets.genre.get('genre:drama'),1);
 const both=filmFacets(d,{rating:'unrated'});assert.equal(both.rating.get('all'),2);assert.equal(both.rating.get('unrated'),1);assert.equal(both.genre.get('unknown'),1);
});
test('exact instant correction preserves precision and never silently downgrades to a day',()=>{
 const a=add(),b=applyCommand(a.data,{type:'startCycle',titleId:a.entityId},{now:at+1});
 const c=applyCommand(b.data,{type:'recordWatch',cycleId:b.entityId,effectiveAt:'2026-11-29T20:01:02.345Z',datePrecision:'instant',timeZone:null,durationMinutes:80,durationSource:'actual'},{now:at+2});
 const action={type:'correctMovieWatch',recordId:c.entityId,instant:'2026-11-29T21:02:03.456Z',durationMinutes:90,durationSource:'actual'};
 const d=act(c.data,action,3);assert.equal(d.watchRecords[0].datePrecision,'instant');assert.equal(d.watchRecords[0].effectiveAt,action.instant);assert.equal(d.watchRecords[0].timeZone,null);
 assert.deepEqual(d.events.slice(0,c.data.events.length),c.data.events);assert.ok(validateVaultPayload(d));
 assert.throws(()=>act(c.data,{...action,instant:undefined,day:'2026-11-29'},4));
});

test('D15 collection lifecycle preserves identities, films, membership, event prefix and backlog',()=>{
 const a=add(),b=act(a.data,{type:'addMovieToCollection',titleId:a.entityId,name:'Fixture group'},1),id=b.collections[0].id;
 const c=act(b,{type:'renameCollection',collectionId:id,name:'Renamed fixture'},2);
 assert.deepEqual(c.events.at(-1).payload,{});assert.equal(c.events.at(-1).aggregateId,id);
 assert.equal(JSON.stringify(c.events).includes('Renamed fixture'),false);
 const d=act(c,{type:'archiveCollection',collectionId:id},3);
 assert.deepEqual(d.mediaTitles,b.mediaTitles);assert.deepEqual(d.collectionMembers,b.collectionMembers);
 assert.equal(listFilms(d,{collection:id}).length,0);assert.equal(listFilms(d).length,1);assert.equal(filmFacets(d).collection.has(id),false);
 assert.throws(()=>act(d,{type:'addMovieToCollection',titleId:a.entityId,collectionId:id}));
 assert.throws(()=>act(d,{type:'removeMovieFromCollection',titleId:a.entityId,collectionId:id}));
 assert.throws(()=>act(d,{type:'renameCollection',collectionId:id,name:'Other'}));
 const restored=act(d,{type:'restoreCollection',collectionId:id},4);
 assert.equal(restored.collections[0].id,id);assert.equal(restored.collections[0].archived,false);assert.equal(listFilms(restored,{collection:id}).length,1);
 assert.deepEqual(restored.events.slice(0,d.events.length),d.events);assert.ok(validateVaultPayload(restored));
 assert.deepEqual(backlogAt(b,new Date(at+10).toISOString()),backlogAt(restored,new Date(at+10).toISOString()));
 assert.equal(reconcilePayload(d,b,{operation:'restore'}).collections[0].archived,true);
 assert.equal(merge(restored,d).collections[0].archived,false);
});
test('D15 collection concurrency combines independent changes and rejects divergent names and archive heads',()=>{
 const a=add(),b=act(a.data,{type:'addMovieToCollection',titleId:a.entityId,name:'Fixture group'},1),id=b.collections[0].id;
 const rename=act(b,{type:'renameCollection',collectionId:id,name:'Renamed fixture'},2);
 const archive=act(b,{type:'archiveCollection',collectionId:id},3);
 const joined=merge(rename,archive);
 assert.deepEqual(joined,merge(archive,rename));assert.equal(joined.collections[0].name,'Renamed fixture');assert.equal(joined.collections[0].archived,true);assert.ok(validateVaultPayload(joined));
 const other=act(b,{type:'renameCollection',collectionId:id,name:'Different fixture'},4);
 assert.throws(()=>merge(rename,other),/concurrentCollectionName/);
 const independentArchive=act(b,{type:'archiveCollection',collectionId:id},5);
 const restored=act(archive,{type:'restoreCollection',collectionId:id},6);
 assert.throws(()=>merge(restored,independentArchive),/concurrentCollectionArchive/);
 assert.equal(merge(archive,independentArchive).collections[0].archived,true);
});
test('D15 legacy collection remains observation, explicit rename/archive merge with old snapshot and forged archive rejected',()=>{
 const a=add(),b=act(a.data,{type:'addMovieToCollection',titleId:a.entityId,name:'Legacy fixture'},1),id=b.collections[0].id;
 const legacy=structuredClone(b);legacy.events=legacy.events.filter(e=>e.kind!=='collectionCreated');
 assert.ok(validateVaultPayload(legacy));const renamed=act(legacy,{type:'renameCollection',collectionId:id,name:'New fixture'},2);
 assert.equal(renamed.events.at(-1).parentEventIds.length,0);assert.equal(merge(legacy,renamed).collections[0].name,'New fixture');
 const archived=act(renamed,{type:'archiveCollection',collectionId:id},3);
 assert.equal(reconcilePayload(archived,legacy,{operation:'restore'}).collections[0].archived,true);
 const forged=structuredClone(archived);forged.collections[0].archived=false;assert.equal(validateVaultPayload(forged),false);
 const invented=structuredClone(legacy);invented.collections[0].archived=true;assert.equal(validateVaultPayload(invented),false);
 const wrong=structuredClone(archived);wrong.events.at(-1).aggregateId=a.entityId;assert.equal(validateVaultPayload(wrong),false);
});
test('D15 standalone collection starts explicit empty baseline; duplicates incl archived blocked; no-op emits nothing',()=>{
 const a=applyFilmAction(initialData(),{type:'createCollection',name:'Fixture empty'},{now:at}),id=a.entityId;
 assert.equal(a.data.historyCheckpoints.length,1);assert.equal(backlogAt(a.data,new Date(at+1).toISOString()).total,0);
 const b=act(a.data,{type:'archiveCollection',collectionId:id},1);
 assert.deepEqual(act(b,{type:'archiveCollection',collectionId:id},2),b);
 assert.throws(()=>act(b,{type:'createCollection',name:'fixture  empty'},3),/bestaat al/);
 const c=act(b,{type:'restoreCollection',collectionId:id},4),d=add(c,'New film');
 assert.equal(d.data.historyCheckpoints.length,1);assert.ok(validateVaultPayload(d.data));
});

test('D15 creation from a legacy empty foundation also records a valid empty baseline',()=>{
 const legacy={appId:'films-series-backlog',schema:1,stage:'foundation'};
 const result=applyFilmAction(legacy,{type:'createCollection',name:'Foundation group'},{now:at});
 assert.ok(validateVaultPayload(result.data));assert.equal(result.data.historyCheckpoints.length,1);assert.equal(result.data.collections.length,1);
});
test('undoing a film just marked as seen takes back the viewing and the status in one step',()=>{
 const run=(x,a,at)=>applyFilmAction(x,a,{now:Date.parse('2026-12-01T10:00:00.000Z')+at});
 const added=run(initialData(),{type:'addMovie',title:'Synthetic'},1),titleId=added.entityId,log=run(added.data,{type:'logMovieWatch',titleId,day:'2026-01-02',timeZone:'Europe/Amsterdam'},2);
 const status=x=>x.mediaTitles[0].status,undo={type:'undoMovieWatch',recordId:log.entityId,previousStatus:'backlog'};assert.equal(status(log.data),'watched');
 const back=run(log.data,undo,3).data;assert.ok(validateVaultPayload(back));assert.equal(status(back),'backlog');assert.equal(back.watchRecords[0].voided,true);
 for(const e of log.data.events)assert.deepEqual(back.events.find(x=>x.id===e.id),e);
 const paused=run(log.data,{type:'setMovieStatus',titleId,status:'paused'},3).data;assert.equal(status(run(paused,undo,4).data),'paused');
 const before=structuredClone(log.data);assert.throws(()=>run(log.data,{...undo,previousStatus:'unknown'},3));assert.deepEqual(log.data,before);
});
