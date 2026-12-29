import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,merge} from '../js/data/foundation.js';
import {applyCommand} from '../js/domain/mutations.js';
import {historyList} from '../js/domain/history-list.js';
const at=Date.parse('2026-04-15T10:00:00.000Z');
function fixture(d=initialData(),i=0){return {get data(){return d;},cmd(type,fields={}){const r=applyCommand(d,{type,...fields},{now:at,makeIdentity:n=>({id:'20000000-0000-4000-8000-'+String(++i).padStart(12,'0'),createdAt:n,updatedAt:n})});d=r.data;return r.entityId;}};}
test('history retains void and correction evidence and separates precision and foreign day zones',()=>{
 const s=fixture(),t=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),c=s.cmd('startCycle',{titleId:t});
 const instant=s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-03-29T22:30:00.000Z',datePrecision:'instant'});
 const day=s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-03-30',datePrecision:'day',timeZone:'Europe/Amsterdam'});
 const foreign=s.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-03-30',datePrecision:'day',timeZone:'America/New_York'});
 const unknown=s.cmd('recordWatch',{cycleId:c});
 s.cmd('correctWatch',{recordId:day,durationMinutes:80,durationSource:'actual'});s.cmd('voidWatch',{recordId:instant});s.cmd('removeTitle',{titleId:t});
 const before=structuredClone(s.data),h=historyList(s.data);
 assert.deepEqual(h.dated.map(x=>x.id),[instant,day]);assert.ok(h.dated[0].voided);assert.equal(h.dated[1].corrections,1);assert.equal(h.dated[1].durationMinutes,80);assert.equal(h.dated[1].removed,true);
 assert.equal(h.otherZone[0].id,foreign);assert.equal(h.undated[0].id,unknown);assert.equal(h.undated[0].effectiveAt,null);assert.deepEqual(s.data,before);
 const forged=structuredClone(s.data);forged.watchRecords[0].durationMinutes=1;assert.equal(historyList(forged),null);
});
test('possible duplicates stay individually visible but explicitly contested',()=>{
 const s=fixture(),t=s.cmd('addTitle',{mediaType:'movie',title:'Film'}),c=s.cmd('startCycle',{titleId:t});
 const a=fixture(s.data,100),b=fixture(s.data,200);for(const q of [a,b])q.cmd('recordWatch',{cycleId:c,effectiveAt:'2026-02-01',datePrecision:'day',timeZone:'Europe/Amsterdam',durationMinutes:80,durationSource:'actual'});
 const d=merge(a.data,b.data),h=historyList(d);assert.equal(h.dated.length,2);assert.ok(h.dated.every(r=>r.conflict));assert.ok(h.dated.every(r=>!r.voided));
});
