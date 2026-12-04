// Compatibility entry point: legacy empty foundation -> domain schema 1.
// Safe deterministic domain union; restore of divergent states stays gated until WP2.6.
import {APP_ID,SCHEMA,COLLECTIONS,emptyDomain} from './schema.js';
import {isFoundation,validatePayload} from './validation.js';
import {mergeDomain,ReconciliationConflict} from './reconciliation.js';
export {APP_ID,SCHEMA,validatePayload};
export const initialData=emptyDomain;
function requireValid(d){if(!validatePayload(d))throw new Error('Ongeldige applicatiekluis.');}
export function migrate(data){
 requireValid(data);
 if(!isFoundation(data))return structuredClone(data);
 const next=emptyDomain();if(data.__pwaSync)next.__pwaSync=structuredClone(data.__pwaSync);return next;
}
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x;}
function appOnly(d){const x=migrate(d);delete x.__pwaSync;for(const k of COLLECTIONS)x[k].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);return x;}
export function merge(local,remote){
 const a=appOnly(local),b=appOnly(remote);
 if(JSON.stringify(canonical(a))===JSON.stringify(canonical(b)))return canonical(a);
 return mergeDomain(a,b);
}
export function reconcilePayload(current,incoming,{operation}){
 if(!['restore','download','force'].includes(operation))throw new Error('Onbekende hersteloperatie.');
 if(operation==='restore'){
  const a=appOnly(current),b=appOnly(incoming);
  if(JSON.stringify(canonical(a))!==JSON.stringify(canonical(b)))throw new ReconciliationConflict('restorePolicyPending');
  return canonical(a);
 }
 return merge(current,incoming);
}
export function getMutationTimestamp(data){
 requireValid(data);if(isFoundation(data)||data.events.length===0)return null;
 return data.events.reduce((max,e)=>Math.max(max,e.createdAt),0);
}
