import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,snapshotDigest} from './performance-digest.mjs';
import {performanceFixture,remoteFixture} from './performance-fixture.mjs';
test('chunked snapshot SHA-256 equals original canonical JSON digest',()=>{
 const d=performanceFixture('small'),r=remoteFixture(d);
 const cases=[d,r,{}, {z:[null,undefined,,{b:2,a:1},'é💚','\\n','\ud800'],a:0,10:1,2:2,skip:undefined}, {records:Array.from({length:2000},(_,i)=>({id:i,notes:'Nederlandse tekst 💚 '.repeat(20)})),other:new Map([['z',1],['a',2]])}];
 for(const x of cases)assert.equal(snapshotDigest(x),digest(x));
 const changed=structuredClone(d);changed.events[0].source='import';
 assert.notEqual(snapshotDigest(changed),snapshotDigest(d));
});