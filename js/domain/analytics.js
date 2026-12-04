// Read-only analytics. No data migration, writes, inferred viewing dates or
// retrospective genre labels. Historical stock and observed viewing differ.
import {isInstant,isDay,TITLE_STATUSES} from '../data/schema.js';
import {backlogBreakdownSeries,viewingObservations} from '../history/projections.js';
import {serviceLabel} from './services.js';
const DAY=86400000;
function calendar(zone){
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit'});
 return n=>{const p=Object.fromEntries(fmt.formatToParts(new Date(n)).map(x=>[x.type,x.value]));return p.year.padStart(4,'0')+'-'+p.month+'-'+p.day;};
}
export function analysisDay(now,zone='Europe/Amsterdam'){
 if(!Number.isFinite(now))throw Error('Ongeldig meetmoment.');
 return calendar(zone)(now);
}
function monthStart(year,month){return String(year).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-01';}
function nextMonth(year,month){return month===12?monthStart(year+1,1):monthStart(year,month+1);}
const priorDay=day=>new Date(Date.parse(day+'T00:00:00.000Z')-DAY).toISOString().slice(0,10);
// Find the first instant of the requested calendar day (or the next existent
// day if a jurisdiction skipped the entire date). No fixed 24h local offset.
export function calendarBoundary(day,zone='Europe/Amsterdam'){
 if(!isDay(day)||day<'0001-01-03'||day>'9999-12-29')throw Error('Ongeldige kalendergrens.');
 const local=calendar(zone),base=Date.parse(day+'T00:00:00.000Z');
 let lo=base-2*DAY,hi=base+2*DAY;
 if(local(lo)>=day||local(hi)<day)throw Error('Kalendergrens niet bepaalbaar.');
 while(hi-lo>1){const mid=lo+Math.floor((hi-lo)/2);if(local(mid)>=day)hi=mid;else lo=mid;}
 return new Date(hi).toISOString();
}
const blank=()=>({watchCount:0,filmWatches:0,episodeWatches:0,actualMinutes:0,estimatedMinutes:0,actualCount:0,estimatedCount:0,unknownDurationCount:0});
function add(t,r){
 t.watchCount++;t[r.episodeId===null?'filmWatches':'episodeWatches']++;
 if(r.durationSource==='actual'){t.actualCount++;t.actualMinutes+=r.durationMinutes;}
 else if(r.durationSource==='estimate'){t.estimatedCount++;t.estimatedMinutes+=r.durationMinutes;}
 else t.unknownDurationCount++;
}
function addGroup(map,key,label,r){
 if(!map.has(key))map.set(key,{key,label,...blank()});
 else if(label<map.get(key).label)map.get(key).label=label;
 add(map.get(key),r);
}
const rows=map=>[...map.values()].sort((a,b)=>b.watchCount-a.watchCount||a.label.localeCompare(b.label,'nl')||a.key.localeCompare(b.key));
export function analyzeYear(data,{year,asOf=new Date().toISOString(),zone='Europe/Amsterdam'}={}){
 if(!isInstant(asOf))throw Error('Ongeldig meetmoment.');
 const today=analysisDay(Date.parse(asOf),zone),currentYear=Number(today.slice(0,4));
 if(!Number.isInteger(year)||year<1||year>Math.min(currentYear,9998))throw Error('Ongeldig analysejaar.');
 const from=monthStart(year,1),to=year===currentYear?today:String(year).padStart(4,'0')+'-12-31';
 const months=[];
 for(let m=1;m<=Number(to.slice(5,7));m++){
  const start=monthStart(year,m),end=priorDay(nextMonth(year,m)),partial=end>=today&&year===currentYear;
  const cut=partial?asOf:new Date(Date.parse(calendarBoundary(nextMonth(year,m),zone))-1).toISOString();
  months.push({month:start.slice(0,7),from:start,to:partial?today:end,partial,at:cut,viewing:null,backlog:null});
 }
 const view=viewingObservations(data,{from,to,zone});
 const stock=backlogBreakdownSeries(data,months.map(m=>m.at));
 for(let i=0;i<months.length;i++)months[i].backlog=stock[i];
 if(!view.totals)return {year,from,to,zone,asOf,coverage:view.coverage,totals:null,months,groups:null,inventory:null,ratings:null};
 const titles=new Map(data.mediaTitles.map(t=>[t.id,t])),services=new Map(),genres=new Map(),series=new Map(),cycles=new Map();
 const episodeMap=new Map(data.episodes.map(e=>[e.id,e])),seasonMap=new Map(data.seasons.map(s=>[s.id,s])),seasons=new Map();
 const totals={...blank(),unknownDateCount:view.totals.unknownDateCount,ambiguousDateCount:view.totals.ambiguousDateCount,excludedConflictCount:view.totals.excludedConflictCount};
 const monthMap=new Map(months.map(m=>[m.month,m]));
 for(const m of months)m.viewing=blank();
 for(const {record:r,day} of view.rows){
  add(totals,r);add(monthMap.get(day.slice(0,7)).viewing,r);
  const title=titles.get(r.titleId);
  addGroup(services,r.serviceId??'unknown',serviceLabel(data,r.serviceId),r);
  // Current manual genre classification only: one observation can count in
  // multiple genres. Unknown is explicit and not a provider inference.
  const seen=new Set();
  for(const g of title.genres??[]){const key=g.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('nl-NL');if(!seen.has(key)){seen.add(key);addGroup(genres,'genre:'+key,g,r);}}
  if(!seen.size)addGroup(genres,'unknown','Genre onbekend',r);
  addGroup(cycles,r.cycleId,title.title+' · ronde '+r.cycleId.slice(-8),r);
  if(r.episodeId!==null){
   const season=seasonMap.get(episodeMap.get(r.episodeId).seasonId);
   addGroup(series,title.id,title.title,r);
   addGroup(seasons,season.id,title.title+' · seizoen '+season.number,r);
  }
 }
 const inventory={movie:Object.fromEntries(TITLE_STATUSES.map(s=>[s,0])),series:Object.fromEntries(TITLE_STATUSES.map(s=>[s,0])),conflictCount:0};
 const blocked=new Set(data.historyConflicts.filter(c=>c.kind==='status'&&c.state==='open').map(c=>c.aggregateId));
 const active=data.mediaTitles.filter(t=>t.removedAt===null);
 for(const t of active){if(blocked.has(t.id))inventory.conflictCount++;else inventory[t.type][t.status]++;}
 const currentRatings=new Map(data.ratings.filter(r=>r.cycleId===null).map(r=>[r.titleId,r.score]));
 const rated=active.map(t=>currentRatings.get(t.id)??null),known=rated.filter(x=>x!==null);
 const ratings={ratedCount:known.length,unratedCount:rated.length-known.length,average:known.length?known.reduce((a,b)=>a+b,0)/known.length:null,distribution:Array.from({length:21},(_,i)=>({score:i/2,count:known.filter(x=>x===i/2).length}))};
 return {year,from,to,zone,asOf,coverage:'observedOnly',totals,months,groups:{services:rows(services),genres:rows(genres),series:rows(series),seasons:rows(seasons),cycles:rows(cycles)},inventory,ratings};
}
