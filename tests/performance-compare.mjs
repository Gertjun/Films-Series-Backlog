// Bounded subprocesses, same runner, exact archived baseline, no external traffic.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cpus} from 'node:os';
import {resolve} from 'node:path';
const baseline=process.env.FILMS_PERF_BASELINE;
if(!baseline)throw Error('FILMS_PERF_BASELINE required');
const worker=fileURLToPath(new URL('./performance-worker.mjs',import.meta.url));
const sizes=['small','normal','large'],ops=['audit','filter','dashboard','analysis','merge','unlock','sync'];
let failed=false;
console.log('PERF environment '+JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0]?.model,baseline:'68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429',candidate:process.env.GITHUB_SHA??'local'}));
for(const [si,size] of sizes.entries())for(const [oi,operation] of ops.entries()){
 const results={};
 for(const side of (si+oi)%2===0?['baseline','candidate']:['candidate','baseline']){
  const run=spawnSync(process.execPath,['--experimental-default-type=module','--expose-gc','--max-old-space-size=3072',worker,side==='baseline'?baseline:resolve('.'),size,operation],{encoding:'utf8',timeout:45000,killSignal:'SIGKILL',maxBuffer:1024*1024});
  if(run.status===0){try{results[side]=JSON.parse(run.stdout.trim().split('\n').at(-1));if(['unlock','sync'].includes(operation))results[side].completedStages=(run.stderr??'').split('\n').filter(l=>l.startsWith('PERF stage ')&&/hook-complete|mock-get-ready|mock-put-decoded|sync-operation-complete|unlock-operation-complete/.test(l));}catch{results[side]={error:'invalid output'};}}
  else results[side]={error:run.error?.code==='ETIMEDOUT'?'timeout 45s':(run.stderr??'').slice(-1600)||String(run.signal??run.status),lastStages:(run.stderr??'').split('\n').filter(l=>l.startsWith('PERF stage ')).slice(-4),completedStages:(run.stderr??'').split('\n').filter(l=>l.startsWith('PERF stage ')&&/create-complete|sync-remote-envelope-ready|sample-operation-and-assertions-complete|hook-complete|mock-get-ready|mock-put-decoded|sync-operation-complete|unlock-operation-complete/.test(l))};
  if(results[side].error&&(side==='candidate'||!results[side].error.startsWith('timeout')))failed=true;
 }
 const {baseline:b,candidate:c}=results,identical=b.digest&&c.digest?b.digest===c.digest:null;
 if(identical===false)failed=true;
 console.log('PERF result '+JSON.stringify({size,operation,...results,identical,deltaPercent:b.median&&c.median?100*(c.median/b.median-1):null}));
}
if(failed)process.exitCode=1;
