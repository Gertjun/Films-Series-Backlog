// Deterministic independent synthetic fixture. Never a real library.
export const scales={small:[100,500,2000],normal:[1000,10000,30000],large:[5000,50000,150000]};
export const asOf='2026-04-30T12:00:00.000Z';
export function performanceFixture(size){
 const [titles,episodes,events]=scales[size]??size;
 const keys=['mediaTitles','seasons','episodes','watchCycles','watchRecords','ratings','collections','collectionMembers','streamingServices','events','historyCheckpoints','historyConflicts'];
 const d={appId:'films-series-backlog',schema:1,stage:'domain',...Object.fromEntries(keys.map(k=>[k,[]]))};
 let n=0,now=Date.parse('2025-12-31T12:00:00.000Z');const heads=new Map(),iso=()=>new Date(now).toISOString();
 const record=(key,fields)=>{const r={id:'50000000-0000-4000-8000-'+String(++n).padStart(12,'0'),createdAt:now,updatedAt:now,...fields};d[key].push(r);return r;};
 function event(kind,aggregateId,entityId,payload={},watchCycleId=null,date={effectiveAt:iso(),datePrecision:'instant',timeZone:null},source='manual'){
  const e=record('events',{eventVersion:1,kind,aggregateId,entityId,watchCycleId,parentEventIds:heads.has(aggregateId)?[heads.get(aggregateId)]:[],recordedAt:iso(),...date,source,payload});heads.set(aggregateId,e.id);return e;
 }
 const cp=record('historyCheckpoints',{recordedAt:iso(),coverage:'known',reason:'initial'});
 event('historyCheckpointCreated',null,null,{checkpointId:cp.id,coverage:'known',reason:'initial'},null,undefined,'system');
 const seriesCount=Math.floor(titles/2),base=1+2*titles+2*seriesCount+2*episodes;
 if(seriesCount<1||events<base)throw Error('Fixture shape not possible');
 const watches=events-base;
 for(let i=0;i<titles;i++){
  now=Date.parse('2026-01-02T10:00:00.000Z')+(i%90)*86400000;
  const type=i<seriesCount?'series':'movie',t=record('mediaTitles',{type,title:'Synthetic '+type+' '+String(i).padStart(5,'0'),status:'backlog',favorite:false,priority:0,notes:'',externalIds:[],removedAt:null});
  event('titleAdded',t.id,t.id);const eps=[];
  if(type==='series'){
   const s=record('seasons',{titleId:t.id,number:1,label:null,special:false,catalogVersion:1});now++;event('seasonAdded',t.id,s.id,{number:1,special:false});now++;event('availabilitySetChanged',t.id,t.id,{knownAiredRegularEpisodes:null,complete:false});
   const count=Math.floor(episodes/seriesCount)+(i<episodes%seriesCount?1:0);
   for(let j=0;j<count;j++){now++;const ep=record('episodes',{seasonId:s.id,number:j+1,label:null,releaseDay:j%5===0?'2026-05-01':'2025-12-01',runtimeMinutes:45,catalogVersion:1});eps.push(ep);event('episodeAdded',t.id,ep.id,{seasonId:s.id,number:ep.number,releaseDay:ep.releaseDay,runtimeMinutes:45});now++;event('availabilitySetChanged',t.id,t.id,{knownAiredRegularEpisodes:null,complete:false});}
  }
  now++;const c=record('watchCycles',{titleId:t.id,number:1,status:'active',startedAt:iso(),completedAt:null});event('watchCycleStarted',t.id,c.id,{},c.id);
  const known=eps.filter(e=>e.releaseDay==='2025-12-01');
  const count=Math.floor(watches/titles)+(i<watches%titles?1:0);
  for(let j=0;j<count;j++){now++;const date={effectiveAt:iso(),datePrecision:'instant',timeZone:null},ep=type==='series'?known[j%known.length]:null;
   const w=record('watchRecords',{titleId:t.id,cycleId:c.id,episodeId:ep?.id??null,...date,durationMinutes:type==='movie'?100:45,durationSource:j%3===0?'estimate':'actual',serviceId:null,voided:false});
   event('watchRecorded',t.id,w.id,{episodeId:w.episodeId,durationMinutes:w.durationMinutes,durationSource:w.durationSource,serviceId:null},c.id,date);
  }
 }
 if(d.events.length!==events||d.episodes.length!==episodes)throw Error('Fixture count mismatch');
 return d;
}
// A valid descendant differing only by one observed status transition.
export function remoteFixture(d){
 const x=structuredClone(d),t=x.mediaTitles[0],now=Date.parse('2026-04-29T12:00:00.000Z'),at=new Date(now).toISOString();
 const es=x.events.filter(e=>e.aggregateId===t.id),used=new Set(es.flatMap(e=>e.parentEventIds));
 t.status='inProgress';t.updatedAt=now;
 x.events.push({id:'50000000-0000-4000-8000-999999999999',createdAt:now,updatedAt:now,eventVersion:1,kind:'statusChanged',aggregateId:t.id,entityId:t.id,watchCycleId:null,parentEventIds:es.filter(e=>!used.has(e.id)).map(e=>e.id),recordedAt:at,effectiveAt:at,datePrecision:'instant',timeZone:null,source:'manual',payload:{status:'inProgress'}});
 return x;
}
