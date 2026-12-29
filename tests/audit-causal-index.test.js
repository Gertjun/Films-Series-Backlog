import test from 'node:test';
import assert from 'node:assert/strict';
import {causalIndex} from '../js/history/causality.js';
import {auditCausalIndex} from '../js/history/audit-causal-index.js';

const event=(id,parents=[],aggregateId='title')=>({id,aggregateId,parentEventIds:parents});
function groups(events){
 const result=new Map();
 for(const e of events){if(!result.has(e.aggregateId))result.set(e.aggregateId,[]);result.get(e.aggregateId).push(e);}
 return result;
}
function compare(events,subsets){
 const expected=causalIndex(events),actual=auditCausalIndex(events,groups(events));
 const ids=[...events.map(e=>e.id),'unknown'];
 for(const a of ids)for(const b of ids)assert.equal(actual.precedes(a,b),expected.precedes(a,b));
 for(const relevant of subsets)assert.deepEqual(actual.maxima(relevant),expected.maxima(relevant));
}
test('audit-local chain proof agrees with DAG traversal across all five-node ordered DAGs',()=>{
 for(let mask=0;mask<1024;mask++){
  const nodes=Array.from({length:5},(_,i)=>event(String(i)));let bit=0;
  for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++)if(mask&(1<<bit++))nodes[i].parentEventIds.push(nodes[j].id);
  const subsets=Array.from({length:32},(_,m)=>nodes.filter((_,i)=>m&(1<<i)));
  for(const order of [nodes,[...nodes].reverse(),[...nodes.slice(2),...nodes.slice(0,2)]])compare(order,subsets);
 }
});
test('audit-local proof preserves cross-group edges, branching, duplicate candidates and unknown IDs',()=>{
 const a=event('a'),b=event('b',['a']),c=event('c',['b']),d=event('d',['a'],'other'),e=event('e',['d'],'other'),f=event('f',[],'separate');
 const nodes=[a,b,c,d,e,f];compare(nodes,[[],[a],[b],[d],[e],[a,c],[b,b],[c,e,f]]);
 const actual=auditCausalIndex(nodes,groups(nodes));
 const foreign=event('b',['missing']);
 assert.throws(()=>actual.maxima([foreign]),/Ontbrekende causale voorganger/);
});
test('unproved singleton and malformed graphs retain existing missing-parent and cycle behavior',()=>{
 const missing=[event('a'),event('b',['unknown'])];
 for(const ci of [causalIndex(missing),auditCausalIndex(missing,groups(missing))])assert.throws(()=>ci.maxima([missing[1]]),/Ontbrekende causale voorganger/);
 const cyclic=[event('a',['b']),event('b',['a'])];compare(cyclic,[[],[cyclic[0]],cyclic]);
 const duplicate=[event('a'),event('a',['a'])];compare(duplicate,[[],[duplicate[1]],duplicate]);
 const complete=[event('a'),event('b',['a'])];
 const incomplete=new Map([['title',[complete[1]]]]);
 assert.deepEqual(auditCausalIndex(complete,incomplete).maxima([complete[1]]),causalIndex(complete).maxima([complete[1]]));
});
test('proof is reconstructed for each audit and does not mutate frozen source events',()=>{
 const a=event('a'),b=event('b',['a']),c=event('c',['b']),nodes=[a,b,c];
 const before=structuredClone(nodes);
 for(const e of nodes){Object.freeze(e.parentEventIds);Object.freeze(e);}Object.freeze(nodes);
 compare(nodes,[[a],[b],[c],[a,b,c]]);assert.deepEqual(nodes,before);
 const changed=structuredClone(nodes);changed[2].parentEventIds=[];
 const next=auditCausalIndex(changed,groups(changed));assert.equal(next.precedes('a','c'),false);assert.deepEqual(next.maxima(changed),[changed[1],changed[2]]);
 changed[2].parentEventIds=['missing'];assert.throws(()=>auditCausalIndex(changed,groups(changed)).maxima([changed[2]]),/Ontbrekende causale voorganger/);
});
