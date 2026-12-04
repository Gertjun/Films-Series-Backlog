import {COLLECTIONS,emptyDomain} from './schema.js';
import {validatePayload} from './validation.js';
import {canonical,equal,compareId,causalIndex,conflictIdentity} from '../history/causality.js';
export class ReconciliationConflict extends Error {
 constructor(code){super('Synchronisatieconflict: '+code+'. Gegevens niet vervangen.');this.name='ReconciliationConflict';this.code=code;}
}
const fail=code=>{throw new ReconciliationConflict(code);};
const sorted=xs=>[...xs].sort((a,b)=>compareId(a.id,b.id));
function union(a,b){
 const map=new Map();
 for(const r of [...a,...b]){if(map.has(r.id)&&!equal(map.get(r.id),r))fail('immutableIdentity');map.set(r.id,r);}
 return sorted(map.values());
}
const getStatus=(e,index)=>e.kind==='titleAdded'?'backlog':e.kind==='statusChanged'?e.payload.status:e.kind==='conflictResolved'?getStatus(index.get(e.payload.chosenEventId),index):fail('statusEvidence');
function isStatus(e,conflicts){return e.kind==='titleAdded'||e.kind==='statusChanged'||(e.kind==='conflictResolved'&&conflicts.get(e.payload.conflictId)?.kind==='status');}
function eventValue(e,field,index){
 switch(field){
 case 'status':return getStatus(e,index);
 case 'priority':return e.kind==='titleAdded'?0:e.payload.priority;
 case 'removedAt':return e.kind==='titleRemoved'?e.createdAt:null;
 case 'cycle':return e.kind==='watchCycleStarted'?{status:'active',completedAt:null}:{status:'completed',completedAt:e.effectiveAt};
 case 'rating':return e.payload.score;
 case 'watch':return e.kind==='watchVoided'?{voided:true}: {effectiveAt:e.effectiveAt,datePrecision:e.datePrecision,timeZone:e.timeZone,durationMinutes:e.payload.durationMinutes,durationSource:e.payload.durationSource,serviceId:e.payload.serviceId,voided:false};
 default:fail('unknownField');
 }
}
const fields={status:['status'],priority:['priority'],removedAt:['removedAt'],cycle:['status','completedAt'],rating:['score'],watch:['effectiveAt','datePrecision','timeZone','durationMinutes','durationSource','serviceId','voided']};
const valueOf=(r,field)=>fields[field].length===1?r[fields[field][0]]:Object.fromEntries(fields[field].map(k=>[k,r[k]]));
function relevant(events,id,field,conflicts){
 const kinds={priority:['titleAdded','priorityChanged'],removedAt:['titleAdded','titleRemoved','titleRestored'],cycle:['watchCycleStarted','watchCycleCompleted'],rating:['ratingChanged'],watch:['watchRecorded','watchCorrected','watchVoided']};
 return events.filter(e=>field==='status'?e.aggregateId===id&&isStatus(e,conflicts):e.entityId===id&&kinds[field].includes(e.kind));
}
function statusConflict(out,aggregateId,events){
 const ids=events.map(e=>e.id).sort(compareId),id=conflictIdentity('status',aggregateId,ids),time=Math.max(...events.map(e=>e.createdAt));
 const next={id,createdAt:time,updatedAt:time,kind:'status',aggregateId,eventIds:ids,state:'open',resolutionEventId:null};
 const prev=out.historyConflicts.find(c=>c.id===id);
 if(prev){if(!equal(prev,next))fail('conflictIdentity');}else out.historyConflicts.push(next);
}
function mergeConflicts(a,b,events){
 const by=new Map(events.map(e=>[e.id,e])),map=new Map();
 for(const c of [...a,...b]){
  const p=map.get(c.id);
  if(!p||equal(p,c)){map.set(c.id,c);continue;}
  const stable=x=>({id:x.id,createdAt:x.createdAt,kind:x.kind,aggregateId:x.aggregateId,eventIds:x.eventIds});
  if(!equal(stable(p),stable(c))||p.state===c.state)fail('conflictIdentity');
  const resolved=p.state==='resolved'?p:c;
  if(by.get(resolved.resolutionEventId)?.payload.conflictId!==c.id)fail('resolutionEvidence');
  map.set(c.id,resolved);
 }
 return sorted(map.values());
}
function mergeRecord(key,a,b,ctx){
 if(equal(a,b))return a;
 if(a.createdAt!==b.createdAt)fail('recordIdentity');
 const names={mediaTitles:['status','priority','removedAt'],watchCycles:['cycle'],ratings:['rating'],watchRecords:['watch']}[key];
 if(!names)fail('recordConflict');
 const mutable=new Set(['updatedAt',...names.flatMap(n=>fields[n])]);
 const stable=r=>Object.fromEntries(Object.entries(r).filter(([k])=>!mutable.has(k)));
 if(!equal(stable(a),stable(b)))fail('recordIdentity');
 const out={...a,updatedAt:Math.max(a.updatedAt,b.updatedAt)};
 for(const name of names){
  const av=valueOf(a,name),bv=valueOf(b,name);
  if(equal(av,bv)&&name!=='status')continue;
  const ea=ctx.ca.maxima(relevant(ctx.a.events,a.id,name,ctx.conflicts)),eb=ctx.cb.maxima(relevant(ctx.b.events,b.id,name,ctx.conflicts));
  const all=ctx.cu.maxima(relevant(ctx.out.events,a.id,name,ctx.conflicts));
  // Existing identical legacy states without evidence may be retained, never used
  // as proof that a different state is causally valid.
  if(!ea.length||!eb.length||!all.length){if(equal(av,bv))continue;fail('missingEvidence');}
  const matches=(value,es,ci)=>es.some(e=>{
   const v=eventValue(e,name,ci.index);return name==='watch'&&v.voided?value.voided===true:equal(v,value);
  });
  if(!matches(av,ea,ctx.ca)||!matches(bv,eb,ctx.cb))fail('projectionMismatch');
  const values=all.map(e=>eventValue(e,name,ctx.cu.index));
  if(!values.every(v=>equal(v,values[0]))){
   if(name!=='status')fail('concurrentField');
   // The representative is deterministic but explicitly NOT authoritative.
   statusConflict(ctx.out,a.id,all);
  }
  const v=values[0];
  if(name==='watch'&&v.voided){
   // A void preserves the exact last observation; concurrent correction vs void
   // is rejected above, and the voided source provides the remaining fields.
   const source=[a,b].find(r=>r.voided);if(!source)fail('projectionMismatch');Object.assign(out,valueOf(source,name));
  }else if(fields[name].length===1)out[fields[name][0]]=v;
  else Object.assign(out,v);
 }
 return out;
}
function duplicateWatches(out,cu){
 const groups=new Map();
 for(const r of out.watchRecords.filter(r=>!r.voided)){
  const key=JSON.stringify([r.cycleId,r.episodeId,r.datePrecision,r.effectiveAt,r.timeZone]);
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);
 }
 for(const records of groups.values()){
  if(records.length<2)continue;
  const ids=new Set(records.map(r=>r.id));
  const events=out.events.filter(e=>e.kind==='watchRecorded'&&ids.has(e.entityId));
  // Sequential, deliberate repeated viewing is not a concurrent duplicate.
  const candidates=events.filter(e=>events.some(f=>e.id!==f.id&&!cu.precedes(e.id,f.id)&&!cu.precedes(f.id,e.id)));
  if(candidates.length<2)continue;
  const eventIds=candidates.map(e=>e.id).sort(compareId),aggregateId=records[0].titleId,id=conflictIdentity('duplicateWatch',aggregateId,eventIds),time=Math.max(...candidates.map(e=>e.createdAt));
  const existing=out.historyConflicts.find(c=>c.id===id);
  if(!existing)out.historyConflicts.push({id,createdAt:time,updatedAt:time,kind:'duplicateWatch',aggregateId,eventIds,state:'open',resolutionEventId:null});
  else if(existing.kind!=='duplicateWatch'||!equal(existing.eventIds,eventIds)||existing.aggregateId!==aggregateId)fail('conflictIdentity');
 }
}
export function mergeDomain(a,b){
 const out=emptyDomain();out.events=union(a.events,b.events);out.historyCheckpoints=union(a.historyCheckpoints,b.historyCheckpoints);
 out.historyConflicts=mergeConflicts(a.historyConflicts,b.historyConflicts,out.events);
 const conflicts=new Map(out.historyConflicts.map(c=>[c.id,c]));
 const ctx={a,b,out,conflicts,ca:causalIndex(a.events),cb:causalIndex(b.events),cu:causalIndex(out.events)};
 for(const key of COLLECTIONS.filter(k=>!['events','historyCheckpoints','historyConflicts'].includes(k))){
  const left=new Map(a[key].map(r=>[r.id,r])),right=new Map(b[key].map(r=>[r.id,r]));
  out[key]=[...new Set([...left.keys(),...right.keys()])].sort(compareId).map(id=>left.has(id)&&right.has(id)?mergeRecord(key,left.get(id),right.get(id),ctx):(left.get(id)??right.get(id)));
 }
 duplicateWatches(out,ctx.cu);
 out.historyConflicts=sorted(out.historyConflicts);
 if(!validatePayload(out))fail('incompatibleRecords');
 return canonical(out);
}
