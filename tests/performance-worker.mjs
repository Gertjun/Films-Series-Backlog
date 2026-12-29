// Run against an exact archived baseline or the candidate. Synthetic only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {digest,snapshotDigest} from './performance-digest.mjs';
import {performance} from 'node:perf_hooks';
import {performanceFixture,remoteFixture,asOf,scales} from './performance-fixture.mjs';
import {sampleCount} from './performance-policy.mjs';
const started=performance.now();
const [root,size,operation]=process.argv.slice(2);
const load=p=>import(pathToFileURL(resolve(root,p)).href);
const {auditHistory}=await load('js/history/projections.js'),{listMedia,mediaFacets}=await load('js/domain/films.js'),{analyzeYear,dashboardSummary}=await load('js/domain/analytics.js'),{merge,migrate}=await load('js/data/foundation.js'),{APP}=await load('js/config.js'),{createVault}=await load('js/core/vault-factory.js'),{createSync}=await load('js/core/sync-factory.js'),{encryptJSON,decryptJSON}=await load('js/core/crypto.js');
// Diagnostic checkpoints only: elapsed process time includes fixture/setup/assertions.
// Memory values are instantaneous observations, not a sampled peak heap.
const stage=(message,details={})=>{
 const {rss,heapUsed,external,arrayBuffers}=process.memoryUsage();
 console.error('PERF stage '+JSON.stringify({size,operation,message,elapsedMs:performance.now()-started,rss,heapUsed,external,arrayBuffers,...details}));
};
stage('fixture-start');
const d=performanceFixture(size),remote=['merge','sync'].includes(operation)?remoteFixture(d):null,samples=[],digests=[],sizes=[],sampleDetails=[];
stage('fixture-ready');
const appOnly=x=>{const y={...x};delete y.__pwaSync;for(const k of Object.keys(y))if(Array.isArray(y[k]))y[k]=[...y[k]].sort((a,b)=>a.id.localeCompare(b.id));return y;};
// Reference digest is fixed before sampling. Reuse the already computed
// actual digest for both equality and the per-sample report, never a cached
// digest of a new output. All assertions and three actual samples remain.
stage('reference-digest-start');
const expectedDigest=operation==='merge'||operation==='sync'?snapshotDigest(appOnly(remote)):operation==='unlock'?snapshotDigest(appOnly(d)):null;
stage('reference-digest-ready');
const memory=()=>{const m=new Map();return {get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const password='synthetic performance fixture password';
async function sample(i,phases){
 // The measured operation retains its existing start/end boundaries. Everything
 // outside it is reported separately, including GC, fixture-vault setup,
 // assertions, hashing, disposal and reporting overhead within the sample.
 const begin=()=>{phases.operationStart=performance.now();return phases.operationStart;};
 const end=t=>{phases.operationEnd=performance.now();return phases.operationEnd-t;};
 if(operation==='filter'){const t=begin(),rows=listMedia(d,{query:'Synthetic',status:'backlog'},'series'),facets=mediaFacets(d,{query:'Synthetic',status:'backlog'},'series');return {ms:end(t),value:{rows:rows.map(r=>r.id),facets}};}
 if(operation==='audit'){const t=begin(),value=auditHistory(d),ms=end(t);assert.ok(value.valid);return {ms,value};}
 if(operation==='analysis'){const t=begin(),value=analyzeYear(d,{year:2026,asOf}),ms=end(t);assert.ok(value.totals);return {ms,value};}
 if(operation==='dashboard'){const t=begin(),value=dashboardSummary(d,{asOf}),ms=end(t);assert.ok(value);return {ms,value};}
 if(operation==='merge'){const t=begin(),value=merge(d,remote),ms=end(t);stage('merge-operation-complete '+i);assert.ok(auditHistory(value).valid);stage('merge-audit-complete '+i);const hash=snapshotDigest(appOnly(value));assert.equal(hash,expectedDigest);return {ms,hash};}
 const counts={},timed=(label,fn)=>typeof fn!=='function'?fn:(...args)=>{
  const t=performance.now();
  try{return fn(...args);}finally{
   const ms=performance.now()-t,c=counts[label]??={calls:0,ms:0};c.calls++;c.ms+=ms;
   stage('hook-complete '+i,{hook:label,call:c.calls,ms,totalMs:c.ms});
  }
 };
 const storage=memory(),v=createVault({storage,storagePrefix:'perf-fixture-'+i,kdfIterations:APP.kdfIterations,validatePayload:timed('validatePayload',APP.validatePayload),reconcilePayload:timed('reconcilePayload',APP.reconcilePayload),restoreMode:APP.restoreMode});
 try{
  stage('create-start '+i);await v.create(password,d);await v.flush();const envelopeBytes=Buffer.byteLength(storage.getItem(v.KEYS.vault));sizes.push(envelopeBytes);stage('create-complete '+i,{envelopeBytes});
  if(operation==='unlock'){v.lock();const t=begin();await v.unlockWithPassword(password);const ms=end(t);stage('unlock-operation-complete '+i,{operationMs:ms,counts});const hash=snapshotDigest(appOnly(v.getData()));assert.equal(hash,expectedDigest);return {ms,hash};}
  if(operation!=='sync')throw Error('Unknown operation');
  const env={...v.getEnvelope(),payload:await encryptJSON(remote,v.getDataKey())};stage('sync-remote-envelope-ready '+i,{remoteEnvelopeBytes:Buffer.byteLength(JSON.stringify(env))});
  const previous=globalThis.fetch;let puts=0,uploaded;
  globalThis.fetch=async(_url,init)=>{if(init.method==='PUT'){stage('mock-put-start '+i);puts++;uploaded=JSON.parse(Buffer.from(JSON.parse(init.body).content,'base64').toString());stage('mock-put-decoded '+i);return Response.json({content:{sha:'synthetic-new'}});}stage('mock-get-start '+i);const response=Response.json({sha:'synthetic-incoming',encoding:'base64',content:Buffer.from(JSON.stringify(env)).toString('base64')});stage('mock-get-ready '+i);return response;};
  let ms,outcome;try{const t=begin();outcome=await createSync({vault:v,appName:'synthetic'}).syncNow({settings:{owner:'fixture',repo:'fixture',branch:'main',path:'fixture.json',token:'synthetic'},merge:timed('merge',merge),migrate:timed('migrate',migrate),schemaVersion:1});ms=end(t);}finally{globalThis.fetch=previous;}
  stage('sync-operation-complete '+i,{operationMs:ms,counts});assert.equal(puts,1);const hash=snapshotDigest(appOnly(v.getData()));assert.equal(hash,expectedDigest);stage('sync-local-digest-verified '+i);assert.equal(snapshotDigest(appOnly(await decryptJSON(uploaded.payload,v.getDataKey()))),hash);stage('sync-upload-digest-verified '+i);return {ms,hash};
 }finally{const t=performance.now();await v.dispose();phases.cleanupMs=performance.now()-t;}
}
for(let i=0;i<sampleCount;i++){
 const sampleStart=performance.now(),phases={cleanupMs:0};
 stage('sample-start '+i);global.gc?.();const x=await sample(i,phases);
 stage('sample-operation-and-assertions-complete '+i,{operationMs:x.ms});samples.push(x.ms);digests.push(x.hash??digest(x.value));stage('sample-digest-complete '+i);
 const totalMs=performance.now()-sampleStart,setupMs=phases.operationStart-sampleStart,operationMs=x.ms,cleanupMs=phases.cleanupMs;
 const verificationMs=totalMs-setupMs-operationMs-cleanupMs;
 const detail={index:i,setupMs,operationMs,verificationMs,cleanupMs,totalMs};
 assert.ok(Object.values(detail).every(v=>Number.isFinite(v)&&v>=0));assert.equal(operationMs,phases.operationEnd-phases.operationStart);
 sampleDetails.push(detail);stage('sample-complete '+i,detail);
}
assert.equal(new Set(digests).size,1);stage('final-report');
const plainBytes=Buffer.byteLength(JSON.stringify(d));
console.log(JSON.stringify({version:APP.version,size,operation,counts:scales[size],samples,median:[...samples].sort((a,b)=>a-b)[1],digest:digests[0],sampleDigests:digests,sampleDetails,workerMs:performance.now()-started,encryptedBytes:sizes[0]??null,peakRssKiB:process.resourceUsage().maxRSS,plainBytes}));
