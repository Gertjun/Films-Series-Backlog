// Deterministic causal ordering; timestamps never select a winner.
export const compareId=(a,b)=>a<b?-1:a>b?1:0;
export function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x;}
export const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function causalIndex(events){
 const index=new Map(events.map(e=>[e.id,e]));
 function precedes(a,b){
  if(a===b)return false;
  const seen=new Set(),stack=[...(index.get(b)?.parentEventIds??[])];
  while(stack.length){const id=stack.pop();if(id===a)return true;if(seen.has(id))continue;seen.add(id);const e=index.get(id);if(!e)throw Error('Ontbrekende causale voorganger.');stack.push(...e.parentEventIds);}
  return false;
 }
 // Walk backwards from relevant events once, marking relevant ancestors.
 function maxima(relevant){
  const wanted=new Set(relevant.map(e=>e.id)),superseded=new Set(),seen=new Set(),stack=relevant.flatMap(e=>e.parentEventIds);
  while(stack.length){const id=stack.pop();if(seen.has(id))continue;seen.add(id);if(wanted.has(id))superseded.add(id);const e=index.get(id);if(!e)throw Error('Ontbrekende causale voorganger.');stack.push(...e.parentEventIds);}
  return relevant.filter(e=>!superseded.has(e.id)).sort((a,b)=>compareId(a.id,b.id));
 }
 return {index,precedes,maxima};
}
// Stable derived identifier, NOT a cryptographic digest or proof of authenticity.
// A collision with any other record is rejected by final validation.
export function conflictIdentity(kind,aggregateId,eventIds){
 const s=JSON.stringify([kind,aggregateId,[...eventIds].sort(compareId)]);
 const h=[2166136261,2246822507,3266489909,668265263];
 for(let i=0;i<s.length;i++)for(let j=0;j<4;j++){h[j]=Math.imul(h[j]^(s.charCodeAt(i)+j*257),16777619)>>>0;}
 const v=h.map(n=>n.toString(16).padStart(8,'0')).join('');
 return v.slice(0,8)+'-'+v.slice(8,12)+'-4'+v.slice(13,16)+'-8'+v.slice(17,20)+'-'+v.slice(20);
}
