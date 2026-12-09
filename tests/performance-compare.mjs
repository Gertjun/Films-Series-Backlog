// Bounded subprocesses, same runner, exact archived baseline, no external traffic.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cpus} from 'node:os';
import {resolve} from 'node:path';
import {performance} from 'node:perf_hooks';
import {scales} from './performance-fixture.mjs';
import {sizes,ops,baselineCommit,heapMiB,sampleCount,scenarioPolicy,decodeWorkerResult,evaluateScenario} from './performance-policy.mjs';
const baseline=process.env.FILMS_PERF_BASELINE;
if(!baseline)throw Error('FILMS_PERF_BASELINE required');
const worker=fileURLToPath(new URL('./performance-worker.mjs',import.meta.url));
let failed=false;
const summary={scenarios:0,candidateComplete:0,paired:0,matchingDigests:0,targetMet:0,reviewRequired:0,technicalFailed:0};
console.log('PERF environment '+JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0]?.model,baseline:baselineCommit,candidate:process.env.GITHUB_SHA??'local',policy:'D18',sampleCount,heapMiB}));
for(const [si,size] of sizes.entries())for(const [oi,operation] of ops.entries()){
 const results={},policy=scenarioPolicy(size,operation);
 for(const side of (si+oi)%2===0?['baseline','candidate']:['candidate','baseline']){
  const started=performance.now();
  const run=spawnSync(process.execPath,['--experimental-default-type=module','--expose-gc','--max-old-space-size='+heapMiB,worker,side==='baseline'?baseline:resolve('.'),size,operation],{encoding:'utf8',timeout:policy.timeoutMs,killSignal:'SIGKILL',maxBuffer:1024*1024});
  results[side]=decodeWorkerResult(run,{size,operation,counts:scales[size],side},performance.now()-started);
 }
 const {baseline:b,candidate:c}=results,assessment=evaluateScenario(size,operation,b,c);
 failed||=assessment.technicalFailed;
 summary.scenarios++;summary.candidateComplete+=Number(!c.error);summary.paired+=Number(!b.error&&!c.error);summary.matchingDigests+=Number(assessment.identical===true);summary.targetMet+=Number(assessment.targetStatus==='met');summary.reviewRequired+=Number(assessment.reviewRequired);summary.technicalFailed+=Number(assessment.technicalFailed);
 console.log('PERF result '+JSON.stringify({size,operation,...results,...assessment}));
}
console.log('PERF summary '+JSON.stringify(summary));
if(failed)process.exitCode=1;
