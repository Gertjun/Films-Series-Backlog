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
