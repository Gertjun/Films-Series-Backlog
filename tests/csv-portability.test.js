import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData} from '../js/data/foundation.js';
import {applyCommand} from '../js/domain/mutations.js';
import {validateVaultPayload} from '../js/data/vault-validation.js';
import {backlogAt,viewingSummary} from '../js/history/projections.js';
import {COLLECTIONS} from '../js/data/schema.js';
import {equal} from '../js/history/causality.js';
import {encodePortable,decodePortable,planPortableImport} from '../js/data/portability.js';
import {parseCsv,suggestMapping,planCsvImport,applyCsvImport,prepareCsvImport,discardCsvImport,commitCsvImport,encodeCatalogCsv,MAX_CSV_BYTES} from '../js/data/csv-portability.js';
const at=Date.parse('2026-04-15T10:00:00.000Z'),bytes=s=>new TextEncoder().encode(s),csv=(s,sep=';')=>parseCsv(bytes(s),sep);
function fixture(data=initialData(),i=0){const identity=n=>({id:'40000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n});return {get data(){return data;},identity,cmd(type,fields={},now=at){const r=applyCommand(data,{type,...fields},{now,makeIdentity:identity});data=r.data;return r.entityId;}};}
const add=(d,parsed,options={},now=at+1000,makeIdentity)=>applyCsvImport(d,parsed,suggestMapping(parsed.header),options,{now,makeIdentity});
test('bounded strict CSV: BOM, semicolon/comma/tab, escaped quotes, line breaks, empty cells',()=>{
 const x=csv('\uFEFFTitel;Soort;Jaar\r\n"Film; ""é""\r\nvolgende regel";film;\r\n');
 assert.deepEqual(x.header,['Titel','Soort','Jaar']);assert.deepEqual(x.rows,[['Film; "é"\r\nvolgende regel','film','']]);
 assert.deepEqual(csv('Naam,Type\n"A,B",movie',',').rows,[['A,B','movie']]);
 assert.deepEqual(csv('Titel\tType\nA\tseries','\t').rows,[['A','series']]);
 for(const x of ['','Titel; titel\nA;B','Titel;Type\nA','Titel;Type\n"A;film','Titel;Type\n"A"x;film','Titel;Type\nA";film','Titel;Type\nA;\0'])assert.throws(()=>csv(x));
 assert.throws(()=>csv('Titel\n'+Array(251).fill('A').join('\n')),/250/);
 assert.throws(()=>parseCsv(new Uint8Array(MAX_CSV_BYTES+1)),/groot/);
 assert.throws(()=>parseCsv(new Uint8Array([0xc3,0x28])),/UTF-8/);
});
test('explicit column mapping and defaults; invalid row blocks entire batch',()=>{
 const x=csv('Onbekend;Naam;Beoordeling;Jaar;Type\nnegeren;A;0;2024;film\nnegeren;B;8,5;2020;serie\nnegeren;C;11;2020;film');
 const map=suggestMapping(x.header),p=planCsvImport(initialData(),x,map);
 assert.equal(p.added,2);assert.equal(p.invalid,1);assert.equal(p.rows[0].value.rating,0);assert.equal(p.rows[1].value.rating,8.5);
 assert.throws(()=>applyCsvImport(initialData(),x,map),/ongeldige rijen/);
 assert.throws(()=>planCsvImport(initialData(),x,{...map,type:map.title}),/maximaal één/);
 const y=csv('Naam\nA');assert.equal(planCsvImport(initialData(),y,suggestMapping(y.header)).invalid,1);
 assert.equal(planCsvImport(initialData(),y,suggestMapping(y.header),{defaultType:'series'}).rows[0].value.status,'backlog');
});
test('duplicate detection includes aliases, removed records and repeated rows, but separates media types',()=>{
 const s=fixture(),t=s.cmd('addTitle',{mediaType:'movie',title:'Origineel'});s.cmd('editTitle',{titleId:t,alternativeTitles:['Andere titel']});s.cmd('removeTitle',{titleId:t});
 const x=csv('Titel;Type;Jaar\n andere  TITEL ;film;2024\nOrigineel;serie;2023\nNieuw;film;2020\nＮｉｅｕｗ;film;2021');
 const p=planCsvImport(s.data,x,suggestMapping(x.header));
 assert.deepEqual(p.rows.map(r=>r.state),['skip','add','add','skip']);assert.match(p.rows[0].reason,/verwijderde/);assert.match(p.rows[3].reason,/dit bestand/);
 const result=add(s.data,x,{},at+1000,s.identity);assert.equal(result.data.mediaTitles.length,3);assert.equal(result.data.mediaTitles[0].removedAt,at);
 assert.equal(add(result.data,x,{},at+2000,s.identity).plan.added,0);
});
test('snapshot import preserves all old records, creates import-time events and gap, never fictitious watches',()=>{
 const s=fixture();s.cmd('initializeHistory');const old=s.cmd('addTitle',{mediaType:'movie',title:'Oud'});const c=s.cmd('startCycle',{titleId:old});s.cmd('recordWatch',{cycleId:c});
 const before=structuredClone(s.data),x=csv('Titel;Type;Status;Jaar;Minuten;Rating;Prioriteit;Favoriet\nNieuw;film;bekeken;2020;95;0;5;ja\nSerie;serie;bezig;;;;0;nee');
 const r=add(s.data,x,{},at+1000,s.identity),d=r.data;
 assert.ok(validateVaultPayload(d));assert.deepEqual(s.data,before);
 for(const k of COLLECTIONS)for(const v of before[k])assert.ok(equal(d[k].find(q=>q.id===v.id),v));
 assert.equal(d.watchRecords.length,before.watchRecords.length);assert.equal(d.watchCycles.length,before.watchCycles.length);
 const fresh=d.mediaTitles.find(t=>t.title==='Nieuw');assert.equal(fresh.status,'watched');assert.equal(fresh.runtimeMinutes,95);assert.equal(fresh.favorite,true);assert.equal(d.ratings.find(r=>r.titleId===fresh.id).score,0);
 assert.ok(d.events.slice(before.events.length).every(e=>e.source==='import'&&e.createdAt===at+1000));
 assert.equal(d.historyCheckpoints.at(-1).reason,'import');assert.equal(d.historyCheckpoints.at(-1).coverage,'unknown');
 assert.equal(backlogAt(d,new Date(at).toISOString()).coverage,'known');
 assert.equal(backlogAt(d,new Date(at+1000).toISOString()).coverage,'unknown');
 assert.equal(viewingSummary(d,{from:'2026-01-01',to:'2026-12-31'}).totals.watchCount,0);
 const observed=applyCommand(d,{type:'reestablishCoverage',confirm:true},{now:at+2000,makeIdentity:s.identity}).data;
 assert.equal(backlogAt(observed,new Date(at+2000).toISOString()).coverage,'known');assert.equal(backlogAt(observed,new Date(at+1000).toISOString()).coverage,'unknown');
 assert.throws(()=>add(before,x,{},at,s.identity),/later/);
});
test('spreadsheet-safe catalog export preserves selected fields, zero and unknown, but not UUID or history',()=>{
 const s=fixture(),id=s.cmd('addTitle',{mediaType:'movie',title:" =1+1"});s.cmd('editTitle',{titleId:id,releaseYear:2020,notes:'niet in CSV',runtimeMinutes:120,favorite:true});s.cmd('setStatus',{titleId:id,status:'watched'});s.cmd('setRating',{titleId:id,score:0});
 s.cmd('addTitle',{mediaType:'series',title:"'Originele apostrof"});const removed=s.cmd('addTitle',{mediaType:'movie',title:'Verwijderd'});s.cmd('removeTitle',{titleId:removed});
 const out=encodeCatalogCsv(s.data),x=csv(out);
 assert.equal(x.ownFormat,true);assert.equal(x.rows.length,2);assert.ok(x.rows.every(row=>row[0].startsWith("'")));assert.doesNotMatch(out,/niet in CSV|Verwijderd|40000000/);
 const d=add(initialData(),x,{escapedTitle:true},at+1000,s.identity).data;
 assert.ok(d.mediaTitles.some(t=>t.title===' =1+1'));assert.ok(d.mediaTitles.some(t=>t.title==="'Originele apostrof"));assert.equal(d.ratings[0].score,0);assert.equal(d.ratings.length,1);assert.equal(d.watchRecords.length,0);assert.equal(d.mediaTitles.some(t=>t.id===id),false);
 assert.equal(planCsvImport(d,x,suggestMapping(x.header),{escapedTitle:true}).added,0);
});
test('full JSON after CSV preserves identities and checkpoint; older source cannot roll back',()=>{
 const s=fixture();s.cmd('initializeHistory');s.cmd('addTitle',{mediaType:'movie',title:'Oud'});const old=structuredClone(s.data);
 const d=add(s.data,csv('Titel;Type\nNieuw;film'),{},at+1000,s.identity).data;
 const decoded=decodePortable(bytes(encodePortable(d))).payload;
 assert.deepEqual(decoded,d);assert.equal(planPortableImport(d,old).unchanged,true);
 const restored=planPortableImport(initialData(),decoded).data;
 for(const k of COLLECTIONS)assert.deepEqual([...restored[k]].sort((a,b)=>a.id.localeCompare(b.id)),[...d[k]].sort((a,b)=>a.id.localeCompare(b.id)));
});
function mock(data){let calls=0,pending=false,queued=null;const ctx={get data(){return structuredClone(data);},getStorageStatus:()=>({pending}),update:async fn=>{calls++;if(queued)await queued();data=fn(structuredClone(data));}};return {ctx,get calls(){return calls;},set pending(v){pending=v;},set data(v){data=v;},set queued(v){queued=v;}};}
const prep=m=>{const x=csv('Titel;Type\nNieuwe titel;movie');return prepareCsvImport(m.ctx.data,x,suggestMapping(x.header),{});};
test('detached CSV preview, atomic one-update commit, no-op repeat, single use',async()=>{
 const m=mock(initialData()),p=prep(m);p.rows[0].value.title='Niet overnemen';assert.equal(m.calls,0);
 assert.deepEqual(await commitCsvImport(m.ctx,p.handle,{isCurrent:()=>true}),{changed:true,added:1});
 assert.equal(m.calls,1);assert.equal(m.ctx.data.mediaTitles[0].title,'Nieuwe titel');
 await assert.rejects(commitCsvImport(m.ctx,p.handle,{isCurrent:()=>true}),/verlopen/);
 const q=prep(m);assert.equal(q.added,0);assert.equal((await commitCsvImport(m.ctx,q.handle,{isCurrent:()=>true})).changed,false);assert.equal(m.calls,1);
});
test('CSV stale, discarded, pending, session abort in queue and persistence failure do not report success',async()=>{
 const m=mock(initialData());let p=prep(m);discardCsvImport(p.handle);await assert.rejects(commitCsvImport(m.ctx,p.handle,{isCurrent:()=>true}),/verlopen/);
 p=prep(m);m.pending=true;await assert.rejects(commitCsvImport(m.ctx,p.handle,{isCurrent:()=>true}),/opslag/);m.pending=false;
 p=prep(m);const s=fixture();s.cmd('addTitle',{mediaType:'movie',title:'Other'});m.data=s.data;await assert.rejects(commitCsvImport(m.ctx,p.handle,{isCurrent:()=>true}),/gewijzigd/);assert.equal(m.calls,0);
 m.data=initialData();p=prep(m);let active=true;m.queued=async()=>{active=false;};await assert.rejects(commitCsvImport(m.ctx,p.handle,{isCurrent:()=>active}),/actueel/);assert.deepEqual(m.ctx.data,initialData());
 p=prep(m);await assert.rejects(commitCsvImport({...m.ctx,update:async fn=>{assert.ok(validateVaultPayload(fn(initialData())));throw Error('Persist failed');}},p.handle,{isCurrent:()=>true}),/Persist failed/);
});
test('CSV preview survives a renewed device ledger and keeps the live one',async()=>{
 const ledger=lastSeenAt=>({version:1,devices:{'50000000-0000-4000-8000-000000000001':{createdAt:1,lastSeenAt,acknowledged:{}}},deletions:{}});
 const m=mock({...initialData(),__pwaSync:ledger(1)}),p=prep(m);m.data={...initialData(),__pwaSync:ledger(2)};
 assert.deepEqual(await commitCsvImport(m.ctx,p.handle,{isCurrent:()=>true}),{changed:true,added:1});assert.deepEqual(m.ctx.data.__pwaSync,ledger(2));
});
