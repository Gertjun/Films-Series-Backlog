import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {performanceFixture} from './performance-fixture.mjs';
const [root,size]=process.argv.slice(2);
const {auditHistory}=await import(pathToFileURL(resolve(root,'js/history/projections.js')));
const d=performanceFixture(size), samples=[];
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const before=hash(d);
let digest;
for(let i=0;i<3;i++){
 const start=performance.now(), result=auditHistory(d);
 samples.push(performance.now()-start);
 assert.equal(result.valid,true);
 const h=hash(result); if(digest)assert.equal(h,digest);digest=h;
}
assert.equal(hash(d),before);
const negative=[];
for(const mutate of [x=>{x.watchRecords[0].durationMinutes=1;},x=>{x.historyCheckpoints[0].coverage='unknown';},x=>{x.events[1].parentEventIds=['50000000-0000-4000-8000-999999999998'];}]){
 const bad=structuredClone(d);mutate(bad);const result=auditHistory(bad);assert.equal(result.valid,false);negative.push(hash(result));
}
console.log(JSON.stringify({size,samples,median:[...samples].sort((a,b)=>a-b)[1],peakRssKiB:process.resourceUsage().maxRSS,digest,negative}));
