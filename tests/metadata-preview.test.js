import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {openMetadataPreview,comparisonFixture,previewTransport} from '../js/provider/metadata-preview-fixtures.js';
import {matchCandidates,posterDescriptor} from '../js/provider/tmdb-normalization.js';
import {LIVE_PROVIDER_ENABLED} from '../js/provider/tmdb-adapter.js';
const code=c=>e=>e?.name==='ProviderError'&&e.code===c;
test('fictional preview has an explicit local transport, no live or storage capability',async()=>{
 assert.equal(LIVE_PROVIDER_ENABLED,false);
 const signal=new AbortController().signal;
 assert.throws(()=>openMetadataPreview(),code('disabled'));
 await assert.rejects(previewTransport('https://example.invalid/3/movie/910001',{signal,method:'GET'}),code('invalid'));
 await assert.rejects(previewTransport('https://api.themoviedb.org/3/movie/910001',{signal,method:'GET',headers:{Authorization:'Bearer real.token'}}),code('invalid'));
 const sources=await Promise.all(['../js/screens/tmdb-lookup.js','../js/screens/tmdb-settings.js','../js/provider/metadata-preview-fixtures.js'].map(p=>readFile(new URL(p,import.meta.url),'utf8')));
 for(const s of sources){
  assert.doesNotMatch(s,/\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|ctx\.update|getAppDeviceSettings|setDeviceSettings|createObjectURL|innerHTML/);
 }
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/connect-src 'self' https:\/\/api\.github\.com;/);
 assert.doesNotMatch(html,/api\.themoviedb\.org|image\.tmdb\.org/);
});
test('fictional search distinguishes candidates and filters by year, never auto-links',async()=>{
 const c=new AbortController(),a=openMetadataPreview(c.signal);
 try{
  const result=await a.search('movie','Aurora');assert.equal(result.synthetic,true);
  const matches=matchCandidates(comparisonFixture('movie'),result.value.results);
  assert.equal(matches.length,2);assert.equal(matches[0].reason,'titleAndYear');assert.equal(matches[1].yearConflict,true);assert.ok(matches.every(m=>m.requiresConfirmation));
  const filtered=await a.search('movie','Aurora',{year:2021});assert.equal(filtered.value.results.length,1);
  assert.equal((await a.search('movie','nothing')).value.results.length,0);
  await assert.rejects(a.search('movie','storing'),code('network'));await assert.rejects(a.search('movie','geweigerd'),code('auth'));
  const before=Date.now();await assert.rejects(a.search('movie','limiet'),code('quota'));
  const until=a.getStatus().quotaUntil;assert.ok(until>=before+30000&&until<=Date.now()+30000);
 }finally{a.close();}
});
test('fictional title, episode and poster contract, unknown duration remains unknown',async()=>{
 const c=new AbortController(),a=openMetadataPreview(c.signal);
 try{
  const m=await a.details('movie',910001);assert.equal(m.value.runtimeMinutes,94);
  const conf=await a.configuration();assert.equal(posterDescriptor(conf.value,m.value.posterPath).size,'w342');
  const t=await a.details('series',920001);assert.equal(t.value.seasons.length,1);assert.equal(t.value.runtimeMinutes,null);
  const s=await a.season(920001,1);assert.equal(s.value.completeness,'unverified');assert.equal(s.value.episodes.length,2);
  const e=await a.episode(920001,1,2);assert.equal(e.value.runtimeMinutes,null);assert.equal(e.value.releaseDay,null);
 }finally{a.close();}
});
test('fictional regional offers are separate from personal services and distinguish three states',async()=>{
 const c=new AbortController(),a=openMetadataPreview(c.signal);
 try{
  const nl=await a.availability('movie',910001,'NL');assert.equal(nl.value.state,'listed');assert.equal(nl.value.offers.length,5);assert.equal(nl.region,'NL');
  const be=await a.availability('movie',910001,'BE');assert.equal(be.value.state,'noListings');assert.equal(be.value.offers.length,0);
  const de=await a.availability('movie',910001,'DE');assert.equal(de.value.state,'unknown');assert.equal(de.value.offers.length,0);
  assert.equal(nl.value.scope,'title');assert.equal(nl.value.link,null);
  assert.equal(a.getStatus().cacheEntries,3);
  c.abort();assert.equal(a.getStatus().closed,true);assert.equal(a.getStatus().cacheEntries,0);
  await assert.rejects(a.availability('movie',910001,'NL'),code('aborted'));
 }finally{a.close();}
});
test('closing a preview cancels queued fixture requests and drops cached results',async()=>{
 const c=new AbortController(),a=openMetadataPreview(c.signal);
 const pending=a.details('movie',910001);
 const rejected=assert.rejects(pending,code('aborted'));a.close();await rejected;
 assert.equal(a.getStatus().cacheEntries,0);assert.equal(a.getStatus().queued,0);
});
