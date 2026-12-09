// D18: benchmark watchdogs are not operation-time targets or capacity evidence.
export const sizes=Object.freeze(['small','normal','large']);
export const ops=Object.freeze(['audit','filter','dashboard','analysis','merge','unlock','sync']);
export const baselineCommit='68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429';
export const sampleCount=3;
export const heapMiB=3072;
const targets={audit:[250,1000,5000],filter:[100,250,500],dashboard:[250,1000,5000],analysis:[500,2000,10000],merge:[1000,5000,15000],unlock:[1000,3000,10000],sync:[3000,20000,60000]};
export function scenarioPolicy(size,operation){
 const index=sizes.indexOf(size);
 if(index<0||!ops.includes(operation))throw Error('Unknown performance scenario');
 const timeoutMs=['unlock','sync'].includes(operation)?[45000,120000,300000][index]:45000;
 return {timeoutMs,targetMs:targets[operation][index]};
}
const time=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const positiveInteger=x=>Number.isSafeInteger(x)&&x>0;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const near=(a,b)=>Math.abs(a-b)<=0.001;
export function validateReport(report,{size,operation,counts,side}){
 if(!report||typeof report!=='object'||report.size!==size||report.operation!==operation||
  JSON.stringify(report.counts)!==JSON.stringify(counts)||typeof report.version!=='string'||!/^\d+\.\d+\.\d+$/.test(report.version)||
  (side==='baseline'&&report.version!=='0.27.0')||!Array.isArray(report.samples)||report.samples.length!==sampleCount||!report.samples.every(time)||
  !Array.isArray(report.sampleDigests)||report.sampleDigests.length!==sampleCount||!sha(report.digest)||!report.sampleDigests.every(x=>x===report.digest)||
  !Array.isArray(report.sampleDetails)||report.sampleDetails.length!==sampleCount||!time(report.workerMs)||!positiveInteger(report.peakRssKiB)||!positiveInteger(report.plainBytes))throw Error('Invalid or incomplete worker report');
 const median=[...report.samples].sort((a,b)=>a-b)[1];
 if(report.median!==median)throw Error('Incorrect worker median');
 if(['unlock','sync'].includes(operation)?!positiveInteger(report.encryptedBytes):report.encryptedBytes!==null)throw Error('Invalid encrypted envelope size');
 let sum=0;
 for(const [i,d] of report.sampleDetails.entries()){
  if(!d||d.index!==i||!['setupMs','operationMs','verificationMs','cleanupMs','totalMs'].every(k=>time(d[k]))||d.operationMs!==report.samples[i]||!near(d.totalMs,d.setupMs+d.operationMs+d.verificationMs+d.cleanupMs))throw Error('Invalid sample timing');
  sum+=d.totalMs;
 }
 if(sum>report.workerMs+0.001)throw Error('Invalid worker timing');
 return report;
}
// Never accept a timeout/nonzero/signal as a completed report, even if stdout
// already contains a plausible JSON result. Partial stages are diagnostic only.
export function decodeWorkerResult(run,context,processMs){
 const {timeoutMs}=scenarioPolicy(context.size,context.operation);
 const stages=(run.stderr??'').split('\n').filter(l=>l.startsWith('PERF stage '));
 const completedStages=stages.filter(l=>/create-complete|sync-remote-envelope-ready|sample-operation-and-assertions-complete|hook-complete|mock-get-ready|mock-put-decoded|sync-operation-complete|unlock-operation-complete|sample-complete/.test(l));
 const failure=(error,errorKind)=>({error,errorKind,timeoutMs,processMs,lastStages:stages.slice(-4),completedStages});
 if(run.error?.code==='ETIMEDOUT')return failure('timeout '+timeoutMs/1000+'s','timeout');
 if(run.error||run.status!==0||run.signal)return failure((run.stderr??'').slice(-1600)||String(run.error?.code??run.signal??run.status),'worker');
 try{
  if(!time(processMs))throw Error('Invalid process timing');
  const report=validateReport(JSON.parse(run.stdout.trim().split('\n').at(-1)),context);
  return {...report,timeoutMs,processMs,completedStages};
 }catch(error){return failure('invalid output: '+error.message,'report');}
}
export function evaluateScenario(size,operation,baseline,candidate){
 const {targetMs}=scenarioPolicy(size,operation);
 const complete=!candidate.error,paired=complete&&!baseline.error;
 const identical=paired?baseline.digest===candidate.digest:null;
 const deltaPercent=paired&&baseline.median>0?100*(candidate.median/baseline.median-1):null;
 const targetStatus=complete?(candidate.median<=targetMs?'met':'review'):'not-run';
 const regressionStatus=deltaPercent===null?'not-compared':candidate.median-baseline.median>baseline.median/10?'review':'within-threshold';
 const technicalFailed=!complete||Boolean(baseline.error&&baseline.errorKind!=='timeout')||identical===false;
 const reviewRequired=technicalFailed||!paired||targetStatus==='review'||regressionStatus!=='within-threshold';
 return {identical,deltaPercent,targetMs,targetStatus,regressionStatus,technicalFailed,reviewRequired};
}
