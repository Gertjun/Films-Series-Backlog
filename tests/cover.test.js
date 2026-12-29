import test from 'node:test';
import assert from 'node:assert/strict';
import {coverShapes,PALETTES,MOTIFS} from '../js/screens/cover.js';
import {isFinished} from '../js/domain/films.js';
const ids=Array.from({length:600},(_,i)=>'00000000-0000-4000-8000-'+String(i).padStart(12,'0'));
test('a cover follows from the id alone and is the same every time',()=>{
 for(const id of ids.slice(0,50))assert.deepEqual(coverShapes(id),coverShapes(id));
 assert.ok(new Set(ids.map(id=>JSON.stringify(coverShapes(id)))).size>400);
});
test('a cover holds only simple shapes, finite numbers and colours of one palette',()=>{
 const backs=new Set();
 for(const id of ids){
  const shapes=coverShapes(id),palette=PALETTES.find(p=>p[0]===shapes[0][1].fill);backs.add(palette[0]);
  assert.ok(shapes.length<=14);
  for(const [tag,{fill,...rest}] of shapes){
   assert.ok(['rect','circle','path'].includes(tag)&&palette.includes(fill));
   assert.doesNotMatch(JSON.stringify(rest),/NaN|Infinity|null|undefined/);
  }
 }
 assert.equal(backs.size,PALETTES.length);assert.equal(Object.keys(MOTIFS).length,8);
});
test('only an undisputed seen or stopped title leaves the list',()=>{
 const t=status=>({id:'a',status}),none=new Set();
 assert.deepEqual(['backlog','inProgress','paused','watched','stopped'].map(s=>isFinished(t(s),none)),[false,false,false,true,true]);
 assert.equal(isFinished(t('watched'),new Set(['a'])),false);
});
