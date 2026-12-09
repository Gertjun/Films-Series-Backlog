import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {sizes,ops,baselineCommit,heapMiB,sampleCount,scenarioPolicy,validateReport,decodeWorkerResult,evaluateScenario} from './performance-policy.mjs';
const context={size:'normal',operation:'sync',counts:[1000,10000,30000],side:'candidate'};
const hash='a'.repeat(64);
function report(samples=[10000,15000,12000]){return {version:'0.40.0',size:context.size,operation:context.operation,counts:context.counts,samples,median:[...samples].sort((a,b)=>a-b)[1],digest:hash,sampleDigests:[hash,hash,hash],sampleDetails:samples.map((operationMs,index)=>({index,setupMs:100,operationMs,verificationMs:50,cleanupMs:20,totalMs:operationMs+170})),workerMs:samples.reduce((a,b)=>a+b,0)+1000,plainBytes:22495943,encryptedBytes:29994916,peakRssKiB:1000000};}
const success=r=>({status:0,signal:null,stdout:JSON.stringify(r)+'\n',stderr:''});
const baseline={...report(),version:'0.27.0'};
test('D18 exact matrix and symmetric watchdog: 42 workers, 53.5 minute maximum',()=>{
 const expected={audit:[250,1000,5000],filter:[100,250,500],dashboard:[250,1000,5000],analysis:[500,2000,10000],merge:[1000,5000,15000],unlock:[1000,3000,10000],sync:[3000,20000,60000]};
 let sum=0;
 for(const [i,size] of sizes.entries())for(const operation of ops){const p=scenarioPolicy(size,operation);assert.deepEqual(p,{targetMs:expected[operation][i],timeoutMs:['unlock','sync'].includes(operation)?[45000,120000,300000][i]:45000});sum+=2*p.timeoutMs;}
 assert.equal(sizes.length*ops.length*2,42);assert.equal(sum,3210000);assert.ok(sum<60*60000);assert.equal(sampleCount,3);assert.equal(heapMiB,3072);assert.equal(baselineCommit,'68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429');assert.throws(()=>scenarioPolicy('other','sync'));assert.throws(()=>scenarioPolicy('normal','other'));
});
test('complete reports require exact counts, all three digests and matching timings',()=>{
 assert.equal(validateReport(report(),context).median,12000);
 assert.equal(validateReport(baseline,{...context,side:'baseline'}).version,'0.27.0');
 for(const change of [r=>r.samples.pop(),r=>r.samples[0]=NaN,r=>r.samples[0]=-1,r=>r.sampleDigests[1]='b'.repeat(64),r=>r.sampleDigests.pop(),r=>r.digest='not-a-hash',r=>r.counts=[1,2,3],r=>r.size='small',r=>r.median=1,r=>r.sampleDetails[0].operationMs++,r=>r.sampleDetails[0].totalMs++,r=>r.sampleDetails.pop(),r=>r.sampleDetails[0].index=2,r=>r.workerMs=1,r=>r.peakRssKiB=0,r=>r.encryptedBytes=null]){const r=report();change(r);assert.throws(()=>validateReport(r,context));}
 assert.throws(()=>validateReport(report(),{...context,side:'baseline'}));
});
test('timeouts and other worker failures cannot pass even with valid-looking stdout',()=>{
 const partial='PERF stage {"message":"sample-complete 0"}\n';
 for(const [run,kind] of [[{...success(report()),error:{code:'ETIMEDOUT'},status:null,signal:'SIGKILL',stderr:partial},'timeout'],[{...success(report()),status:1},'worker'],[{...success(report()),status:null,signal:'SIGKILL'},'worker'],[{...success(report()),error:{code:'ENOBUFS'}},'worker'],[success({samples:[1,2]}),'report'],[{...success(report()),stdout:'not JSON'},'report']]){const result=decodeWorkerResult(run,context,42);assert.equal(result.errorKind,kind);assert.equal(result.timeoutMs,120000);assert.equal(result.median,undefined);}
 const result=decodeWorkerResult({...success(report()),error:{code:'ETIMEDOUT'},stderr:partial},context,120001);assert.equal(result.completedStages.length,1);
 const real=spawnSync(process.execPath,['-e','setInterval(()=>{},1000)'],{timeout:50,killSignal:'SIGKILL',encoding:'utf8'});assert.equal(decodeWorkerResult(real,context,50).errorKind,'timeout');
});
test('successful worker preserves exact report and separate process clock',()=>{
 const r=report(),out=decodeWorkerResult(success(r),context,40000);assert.equal(out.median,r.median);assert.equal(out.processMs,40000);assert.equal(out.workerMs,r.workerMs);assert.equal(out.timeoutMs,120000);assert.deepEqual(out.sampleDetails,r.sampleDetails);
});
test('D18 reports operation goals and >10% regression independently of technical integrity',()=>{
 const base=report([10000,10000,10000]);
 for(const [ms,target,regression,review] of [[9000,'met','within-threshold',false],[11000,'met','within-threshold',false],[11001,'met','review',true],[20000,'met','review',true],[20001,'review','review',true]]){
  const c=report([ms,ms,ms]),r=evaluateScenario('normal','sync',base,c);assert.equal(r.targetStatus,target);assert.equal(r.regressionStatus,regression);assert.equal(r.reviewRequired,review);assert.equal(r.technicalFailed,false);assert.equal(r.identical,true);
 }
 const zero=report([0,0,0]);assert.equal(evaluateScenario('normal','sync',zero,report()).reviewRequired,true);
 const mismatch=evaluateScenario('normal','sync',base,{...report(),digest:'b'.repeat(64)});assert.equal(mismatch.technicalFailed,true);assert.equal(mismatch.identical,false);
});
test('baseline timeout remains unpaired/open; candidate timeout and non-timeout baseline errors fail',()=>{
 const timeout={error:'timeout 120s',errorKind:'timeout'},bad={error:'invalid output',errorKind:'report'};
 const a=evaluateScenario('normal','sync',timeout,report());assert.equal(a.technicalFailed,false);assert.equal(a.reviewRequired,true);assert.equal(a.identical,null);assert.equal(a.deltaPercent,null);
 for(const [b,c] of [[bad,report()],[baseline,timeout],[timeout,timeout],[baseline,bad]]){const r=evaluateScenario('normal','sync',b,c);assert.equal(r.technicalFailed,true);assert.equal(r.reviewRequired,true);assert.equal(r.identical,null);}
});
