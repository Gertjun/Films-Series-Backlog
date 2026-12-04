// Benchmark-only hash of exactly the same canonical JSON bytes. Chunk at
// top-level collection records to avoid a whole-snapshot canonical copy/string.
// appOnly() has already sorted collection records by ID. Nested array order,
// canonical object ordering, UTF-8 encoding and SHA-256 are unchanged.
import {createHash} from 'node:crypto';
export const canonical=x=>Array.isArray(x)?x.map(canonical):x instanceof Map?[...x].sort((a,b)=>String(a[0]).localeCompare(String(b[0]))).map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const digest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
export function snapshotDigest(x){
 const hash=createHash('sha256');
 let chunk='';
 const add=s=>{chunk+=s;if(chunk.length>=65536){hash.update(chunk);chunk='';}};
 // Numeric object keys are ordered by JSON.stringify even after sorting.
 const keys=Object.keys(Object.fromEntries(Object.keys(x).sort().map(k=>[k,true])));
 add('{');let first=true;
 for(const k of keys){
  const value=x[k],scalar=Array.isArray(value)?null:JSON.stringify(canonical(value));
  if(!Array.isArray(value)&&scalar===undefined)continue;
  if(!first)add(',');first=false;add(JSON.stringify(k)+':');
  if(Array.isArray(value)){
   add('[');
   for(let i=0;i<value.length;i++){if(i)add(',');add(JSON.stringify(canonical(value[i]))??'null');}
   add(']');
  }else add(scalar);
 }
 add('}');if(chunk)hash.update(chunk);
 return hash.digest('hex');
}
