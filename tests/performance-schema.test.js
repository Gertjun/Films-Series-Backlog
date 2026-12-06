import test from 'node:test';
import assert from 'node:assert/strict';
import {isInstant,isDay} from '../js/data/schema.js';
import {validateDomain} from '../js/data/validation.js';
import {performanceFixture} from './performance-fixture.mjs';
test('single parse instant check preserves previous strict canonical date rules',()=>{
 const old=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
 for(const v of [null,undefined,0,'','2026-01-01T00:00:00.000Z','0000-01-01T00:00:00.000Z','9999-12-31T23:59:59.999Z','2024-02-29T12:00:00.000Z','2026-02-29T12:00:00.000Z','2026-04-31T12:00:00.000Z','2026-01-01T24:00:00.000Z','2026-01-01T00:00:60.000Z','2026-13-01T00:00:00.000Z','2026-01-01T00:00:00Z','2026-01-01T00:00:00.000+00:00']){
  assert.equal(isInstant(v),old(v),String(v));
 }
 assert.equal(isDay('2024-02-29'),true);assert.equal(isDay('2026-02-29'),false);
});
test('structural validation checks reused and distinct instants and unsorted causal graphs',()=>{
 const data=performanceFixture([4,6,32]);
 const [root,first,child]=data.events;
 data.events.reverse();
 assert.equal(validateDomain(data),true);
 child.effectiveAt='2024-02-29T12:00:00.000Z';
 assert.equal(validateDomain(data),true);
 child.effectiveAt='2026-02-29T12:00:00.000Z';
 assert.equal(validateDomain(data),false);
 child.effectiveAt=child.recordedAt;
 assert.equal(validateDomain(data),true);
 first.parentEventIds=[root.id,child.id];
 assert.equal(validateDomain(data),false);
 first.parentEventIds=[root.id];
 assert.equal(validateDomain(data),true);
});

test('structural parent walk accepts shared ancestors and a deep reversed chain',()=>{
 const data=performanceFixture([4,6,32]);
 const title=data.mediaTitles[0];
 const root=data.events.find(event=>event.aggregateId===title.id);
 const events=Array.from({length:12000},(_,i)=>({
  ...root,
  id:'60000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),
  kind:'statusChanged',
  payload:{status:'backlog'},
  parentEventIds:[i===0?root.id:'60000000-0000-4000-8000-'+String(i).padStart(12,'0')]
 }));
 events[2].parentEventIds=[events[1].id,events[0].id];
 data.events=[...events].reverse().concat(data.events);
 assert.equal(validateDomain(data),true);
 events[0].parentEventIds=[events.at(-1).id];
 assert.equal(validateDomain(data),false);
 events[0].parentEventIds=['70000000-0000-4000-8000-000000000001'];
 assert.equal(validateDomain(data),false);
});
