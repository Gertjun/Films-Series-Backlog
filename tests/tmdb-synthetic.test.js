import test from 'node:test';
import assert from 'node:assert/strict';
import {createTmdbAdapter,isReadToken} from '../js/provider/tmdb-adapter.js';
import {normalizeSearch,normalizeDetails,normalizeSeason,normalizeEpisode,normalizeAvailability,normalizeConfiguration,posterDescriptor,matchCandidates,certainMatch,TMDB_NOTICE,WATCH_ATTRIBUTION} from '../js/provider/tmdb-normalization.js';
import {initialData} from '../js/data/foundation.js';
import {applyFilmAction} from '../js/domain/films.js';
import {readFile} from 'node:fs/promises';

const movie={id:101,title:'Synthetic film',original_title:'Fixture film',release_date:'2020-03-01',poster_path:'/synthetic.jpg',overview:'Fixture overview'};
const tv={id:101,name:'Synthetic series',original_name:'Fixture series',first_air_date:'2021-02-01',poster_path:'/series.png'};
const episode={id:303,season_number:1,episode_number:1,name:'Episode fixture',air_date:'2020-01-01',runtime:42};
const season={id:202,season_number:1,name:'Season fixture',air_date:'2020-01-01',episodes:[episode]};
const providers={id:101,results:{NL:{link:'https://www.themoviedb.org/movie/101-synthetic/watch?locale=NL',flatrate:[{provider_id:1,provider_name:'Fixture subscription',logo_path:'/fixture.png'}],rent:[{provider_id:2,provider_name:'Fixture rent'}]},BE:{buy:[]},DE:{link:'https://example.invalid/'}}};
const configuration={images:{secure_base_url:'https://image.tmdb.org/t/p/',poster_sizes:['w92','w342','original','evil']}};
const json=(value,status=200,headers={})=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json',...headers}});
const code=c=>e=>e?.name==='ProviderError'&&e.code===c;
function fixture(transport,options={}){
 let time=Date.parse('2026-12-04T10:00:00Z'),online=true;
 const controller=new AbortController(),calls=[];
 const adapter=createTmdbAdapter({signal:controller.signal,token:'synthetic-fixture.token-payload.token-signature',now:()=>time,online:()=>online,
  transport:async(url,init)=>{calls.push({url,init});return transport(url,init);},...options});
 return {adapter,calls,controller,tick:(ms=1001)=>{time+=ms;},offline:()=>{online=false;}};
}
test('no network default in the adapter, only a read token, and the page policy allows just two TMDB addresses',async()=>{
 const signal=new AbortController().signal,token='synthetic-fixture.token-payload.token-signature',transport=()=>{throw Error('must not call')};
 assert.throws(()=>createTmdbAdapter({signal,token}),code('disabled'));
 for(const bad of [null,'','a'.repeat(32),'a.b.c','two-parts-only.second-part',token+'.four-parts',token+' ',token+'\n','x'.repeat(2100)+'.token-payload.token-signature']){
  assert.equal(isReadToken(bad),false);assert.throws(()=>createTmdbAdapter({signal,token:bad,transport}),code('disabled'));
 }
 const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8'),html=await read('index.html');
 assert.match(html,/connect-src 'self' https:\/\/api\.github\.com https:\/\/api\.themoviedb\.org https:\/\/image\.tmdb\.org;/);
 assert.match(html,/img-src 'self' data: blob:;/);assert.match(html,/default-src 'self'; script-src 'self'; style-src 'self';/);
 assert.doesNotMatch(await read('sw.js'),/themoviedb|image\.tmdb/);
 for(const path of ['js/provider/tmdb-adapter.js','js/provider/tmdb-session.js','js/provider/tmdb-image.js','js/screens/tmdb-lookup.js','js/screens/tmdb-settings.js','js/screens/tmdb-credit.js','js/screens/poster.js'])
  assert.doesNotMatch(await read(path),/XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|caches\.|ctx\.update\(|setDeviceSettings|innerHTML|api_key/,path);
});
test('one odd search row or episode does not hide the others',()=>{
 assert.deepEqual(normalizeSearch('movie',{page:1,total_pages:1,results:[{id:7},movie,{...movie,id:0}]},1).results.map(x=>x.providerId),[101]);
 assert.deepEqual(normalizeSeason({...season,episodes:[{...episode,id:304,episode_number:0},episode]},1).episodes.map(x=>x.number),[1]);
});
test('only a sure match gives a picture: year, a single title, or one that is far better known',()=>{
 const rows=(...xs)=>normalizeSearch('movie',{page:1,total_pages:1,results:xs.map(([id,title,date,vote_count,original_title])=>({id,title,release_date:date,vote_count,original_title}))},1).results;
 const pick=(personal,results)=>certainMatch({type:'movie',...personal},results)?.providerId??null;
 const remakes=rows([1,'Koning','1994-01-01',9000],[2,'Koning','2019-01-01',8000]);
 assert.equal(pick({title:'Koning'},remakes),null);assert.equal(pick({title:'koning ',releaseYear:2019},remakes),2);
 assert.equal(pick({title:'Koning',releaseDay:'1994-06-01'},remakes),1);assert.equal(pick({title:'Koning',releaseYear:2005},remakes),null);
 const known=rows([1,'Koning','1994-01-01',5],[2,'Koning','2019-01-01',8000]);assert.equal(pick({title:'Koning'},known),2);
 assert.equal(pick({title:'Koning'},rows([1,'Koning','1994-01-01',0],[2,'Koning','2019-01-01',50])),null);
 assert.equal(pick({title:'Koning'},rows([1,'Koning en meer','1994-01-01',9000])),null);
 assert.equal(pick({title:'The King'},rows([1,'Koning','1994-01-01',900,'The King'])),1);
 const obscure=rows([1,'Koning','1994-01-01',9]);assert.equal(pick({title:'Koning'},obscure),null);assert.equal(pick({title:'Koning',releaseYear:1994},obscure),1);
 assert.equal(certainMatch({type:'series',title:'Koning'},known),null);
});
test('synthetic movie and TV lookup use GET, allowlist, header-only token, language and region',async()=>{
 const x=fixture(async url=>json({page:1,total_pages:1,results:[new URL(url).pathname.endsWith('/movie')?movie:tv]}));
 try{
  const a=await x.adapter.search('movie','Fixture & test /?token=',{year:2020});
  const b=await x.adapter.search('series','Fixture',{year:2021});
  assert.equal(a.value.results[0].mediaType,'movie');assert.equal(b.value.results[0].mediaType,'series');
  assert.equal(a.region,'NL');assert.equal(b.region,null);
  for(const {url,init} of x.calls){
   const u=new URL(url);assert.equal(u.origin,'https://api.themoviedb.org');
   assert.equal(u.searchParams.get('language'),'nl-NL');assert.equal(u.searchParams.get('include_adult'),'false');
   assert.equal(init.method,'GET');assert.equal(init.headers.Authorization,'Bearer synthetic-fixture.token-payload.token-signature');
   assert.equal(init.cache,'no-store');assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit');assert.equal(init.referrerPolicy,'no-referrer');
   assert.equal(url.includes('synthetic-fixture.token-payload.token-signature'),false);assert.equal(u.searchParams.has('api_key'),false);
  }
  assert.equal(new URL(x.calls[0].url).searchParams.get('query'),'Fixture & test /?token=');
  assert.equal(new URL(x.calls[0].url).searchParams.get('region'),'NL');
  assert.equal(new URL(x.calls[1].url).searchParams.get('first_air_date_year'),'2021');
  await assert.rejects(x.adapter.search('../configuration','Fixture'),code('invalid'));
  await assert.rejects(x.adapter.details('movie','101/../../'),code('invalid'));
  assert.equal(x.calls.length,2);
 }finally{x.adapter.close();}
});
test('detail and episode projections retain unknowns, reject identity and hierarchy mismatch, never infer series completion',async()=>{
 const x=fixture(async url=>{const p=new URL(url).pathname;if(p.endsWith('/episode/1'))return json(episode);if(p.endsWith('/season/1'))return json(season);if(p.includes('/movie/'))return json({...movie,runtime:0,genres:[{name:'Drama'}],credits:{cast:[{name:'Synthetic actor'}],crew:[{name:'Synthetic director',job:'Director'}]}});return json({...tv,status:'Ended',seasons:[{id:202,season_number:1,episode_count:1}]});});
 try{
  const a=await x.adapter.details('movie',101);assert.equal(a.value.runtimeMinutes,null);assert.deepEqual(a.value.directors,['Synthetic director']);
  const b=await x.adapter.details('series',101);assert.equal(b.value.providerStatus,'Ended');assert.equal(b.value.seasons[0].episodeCount,1);
  x.tick();const c=await x.adapter.season(101,1);const d=await x.adapter.episode(101,1,1);
  assert.equal(c.value.completeness,'unverified');assert.equal(d.value.runtimeMinutes,42);
  assert.throws(()=>normalizeDetails('movie',102,movie),code('invalid'));
  assert.throws(()=>normalizeSeason({...season,episodes:[episode,{...episode,id:304}]},1),code('invalid'));
  assert.throws(()=>normalizeEpisode(episode,2,1),code('invalid'));
  assert.equal(normalizeEpisode({...episode,air_date:'2026-02-30',runtime:0},1).releaseDay,null);
 }finally{x.adapter.close();}
});
test('movie versus series and remakes remain suggestions; no personal UUID or history writes',()=>{
 const results=normalizeSearch('movie',{page:1,total_pages:1,results:[movie,{...movie,id:102,release_date:'1990-01-01'}]},1).results;
 const data=applyFilmAction(initialData(),{type:'addMovie',title:'Synthetic film'}).data;
 const snapshot=structuredClone(data),title={...data.mediaTitles[0],releaseYear:2020};
 const suggestions=matchCandidates(title,[...results,...normalizeSearch('series',{page:1,total_pages:1,results:[tv]},1).results]);
 assert.equal(suggestions.length,2);assert.equal(suggestions[0].reason,'titleAndYear');assert.equal(suggestions[1].yearConflict,true);
 assert.ok(suggestions.every(x=>x.requiresConfirmation));
 const linked=matchCandidates({...title,externalIds:[{provider:'tmdb',value:'102'}]},results);
 assert.equal(linked[0].reason,'providerIdentity');assert.equal(linked[1].reason,'differentProviderIdentity');
 assert.deepEqual(data,snapshot);
});
test('posters allow only configured trusted HTTPS base, raster path and bounded sizes',async()=>{
 const x=fixture(async()=>json(configuration));
 try{
  const c=(await x.adapter.configuration()).value;
  assert.deepEqual(c.posterSizes,['w92','w342']);
  assert.equal(posterDescriptor(c,'/synthetic.jpg').url,'https://image.tmdb.org/t/p/w342/synthetic.jpg');
  for(const p of ['https://evil.invalid/x.jpg','//evil.invalid/x.jpg','/../x.jpg','/%2e%2e.jpg','/x.svg','/x.jpg?secret=1'])assert.equal(posterDescriptor(c,p),null);
  assert.equal(posterDescriptor(c,'/synthetic.jpg','original'),null);
  assert.throws(()=>normalizeConfiguration({images:{secure_base_url:'https://evil.invalid/',poster_sizes:['w342']}}),code('invalid'));
  // Verbatim from section 3 of the TMDB API terms, read 28 December 2026.
  assert.equal(TMDB_NOTICE,'This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.');assert.match(WATCH_ATTRIBUTION,/JustWatch/);
 }finally{x.adapter.close();}
});
test('streaming region cache is isolated, missing is unknown and empty listing is not a guarantee',async()=>{
 const x=fixture(async()=>json(providers));
 try{
  const a=await x.adapter.availability('movie',101,'NL'),b=await x.adapter.availability('movie',101,'BE');
  assert.equal(a.value.state,'listed');assert.equal(a.value.scope,'title');assert.deepEqual(a.value.offers.map(x=>x.kind),['flatrate','rent']);
  assert.equal(b.value.state,'noListings');assert.equal(b.value.region,'BE');
  assert.equal(a.value.link,'https://www.themoviedb.org/movie/101-synthetic/watch');
  assert.equal(x.calls[0].url,x.calls[1].url);assert.equal(new URL(x.calls[0].url).hash,'');
  x.tick();const c=await x.adapter.availability('movie',101,'US'),d=await x.adapter.availability('movie',101,'DE');
  assert.equal(c.value.state,'unknown');assert.equal(d.value.link,null);assert.equal(d.value.state,'unknown');
  assert.equal((await x.adapter.availability('movie',101,'NL')).value.state,'listed');assert.equal(x.calls.length,4);
  assert.equal(normalizeAvailability('movie',101,{id:101,results:{NL:{flatrate:[],free:[],ads:[],rent:[],buy:[]}}},'NL').state,'noListings');
  assert.throws(()=>normalizeAvailability('movie',101,{...providers,id:102},'NL'),code('invalid'));
 }finally{x.adapter.close();}
});
test('session cache deduplicates, clones, expires and provides bounded offline fallback',async()=>{
 const x=fixture(async()=>json(movie));
 try{
  const [a,b]=await Promise.all([x.adapter.details('movie',101),x.adapter.details('movie',101)]);
  assert.equal(x.calls.length,1);a.value.title='mutated';assert.equal(b.value.title,'Synthetic film');
  x.offline();assert.equal((await x.adapter.details('movie',101)).value.title,'Synthetic film');
  await assert.rejects(x.adapter.details('movie',102),code('network'));
  x.tick(16*60*1000);await assert.rejects(x.adapter.details('movie',101),code('network'));
  assert.equal(x.adapter.getStatus().cacheEntries,0);
 }finally{x.adapter.close();}
});
test('cache size and entry limits, explicit purge, no response-body or secret in errors/status',async()=>{
 const x=fixture(async url=>json({...movie,id:Number(new URL(url).pathname.split('/').at(-1))}));
 try{
  for(let id=1;id<=35;id++){await x.adapter.details('movie',id);x.tick();}
  assert.equal(x.adapter.getStatus().cacheEntries,32);assert.ok(x.adapter.getStatus().cacheBytes<=512*1024);
  assert.equal(JSON.stringify(x.adapter.getStatus()).includes('synthetic-fixture.token-payload.token-signature'),false);
  await x.adapter.details('movie',1);assert.equal(x.calls.length,36);
  x.adapter.clearCache();assert.equal(x.adapter.getStatus().cacheEntries,0);
 }finally{x.adapter.close();}
});
test('429 cooldown honors Retry-After, no retry or leaked response content',async()=>{
 let attempt=0;const x=fixture(async()=>++attempt===1?json({message:'fixture private error'},429,{'Retry-After':'30'}):json(movie));
 try{
  await assert.rejects(x.adapter.details('movie',101),e=>code('quota')(e)&&!e.message.includes('fixture private error'));
  assert.equal(x.adapter.getStatus().quotaBlocked,true);
  x.tick(29999);await assert.rejects(x.adapter.details('movie',101),code('quota'));assert.equal(attempt,1);
  x.tick(1);assert.equal((await x.adapter.details('movie',101)).value.providerId,101);assert.equal(attempt,2);
 }finally{x.adapter.close();}
});
test('authorization, invalid JSON, redirects, oversize and transport exceptions fail with generic messages',async()=>{
 for(const [response,expected] of [
  [()=>json({secret:'fixture error'},401),'auth'],
  [()=>json({secret:'fixture error'},403),'auth'],
  [()=>json({},404),'missing'],
  [()=>json({},503),'network'],
  [()=>new Response('not json',{headers:{'Content-Type':'application/json'}}),'invalid'],
  [()=>new Response('x',{headers:{'Content-Type':'text/html'}}),'invalid'],
  [()=>new Response('{}',{headers:{'Content-Type':'application/json','Content-Length':'9999999'}}),'invalid'],
  [()=>({status:200,redirected:true,url:'https://evil.invalid'}),'network'],
  [()=>{throw Error('fixture private token');},'network']
 ]){
  const x=fixture(async()=>response());
  try{await assert.rejects(x.adapter.details('movie',101),e=>code(expected)(e)&&!e.message.includes('fixture'));assert.equal(x.adapter.getStatus().cacheEntries,0);}finally{x.adapter.close();}
 }
});
test('abort closes session, cancels in-flight/queued work and rejects late results even if transport ignores signal',async()=>{
 let release;
 const x=fixture(async()=>new Promise(r=>{release=r;}));
 const p=x.adapter.details('movie',101),q=x.adapter.details('movie',102),queued=x.adapter.details('movie',103);
 const all=Promise.allSettled([p,q,queued]);
 await Promise.resolve();await Promise.resolve();
 x.controller.abort();release?.(json(movie));
 const result=await all;assert.ok(result.every(x=>x.status==='rejected'&&code('aborted')(x.reason)));
 assert.equal(x.adapter.getStatus().closed,true);assert.equal(x.adapter.getStatus().cacheEntries,0);
 await assert.rejects(x.adapter.details('movie',101),code('aborted'));
 assert.ok(x.calls.every(c=>c.init.signal.aborted));assert.ok(x.calls.length<=4);
});
test('request scheduling allows four at a time and ten per second',async()=>{
 const timestamps=[];let active=0,peak=0;
 const x=fixture(async url=>{timestamps.push(Date.now());peak=Math.max(peak,++active);await new Promise(r=>setTimeout(r,20));active--;return json({...movie,id:Number(new URL(url).pathname.split('/').at(-1))});},{now:Date.now});
 try{
  await Promise.all(Array.from({length:11},(_,i)=>x.adapter.details('movie',i+1)));
  assert.ok(peak<=4);assert.ok(timestamps[10]-timestamps[0]>=990);
 }finally{x.adapter.close();}
});
test('request timeout aborts transport and does not cache a late response',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const x=fixture(async()=>new Promise(()=>{}));
 try{
  const result=x.adapter.details('movie',101),settled=assert.rejects(result,code('timeout'));
  await Promise.resolve();await Promise.resolve();
  t.mock.timers.tick(10000);await settled;
  assert.equal(x.calls[0].init.signal.aborted,true);assert.equal(x.adapter.getStatus().cacheEntries,0);
 }finally{x.adapter.close();t.mock.timers.reset();}
});

test('cache purge cancels in-flight requests and late responses cannot refill it',async()=>{
 let release;
 const x=fixture(async()=>new Promise(r=>{release=r;}));
 try{
  const result=x.adapter.details('movie',101),settled=assert.rejects(result,code('aborted'));
  await Promise.resolve();await Promise.resolve();
  x.adapter.clearCache();release?.(json(movie));
  await settled;assert.equal(x.adapter.getStatus().cacheEntries,0);assert.equal(x.adapter.getStatus().closed,false);
  assert.equal(x.calls[0].init.signal.aborted,true);
 }finally{x.adapter.close();}
});
test('body stream byte limit aborts oversized response without reading the whole body',async()=>{
 let pulled=0,cancelled=false;
 const x=fixture(async()=>new Response(new ReadableStream({
  pull(controller){pulled++;controller.enqueue(new Uint8Array(1024*1024));if(pulled===10)controller.close();},
  cancel(){cancelled=true;}
 }),{headers:{'Content-Type':'application/json'}}));
 try{
  await assert.rejects(x.adapter.details('movie',101),code('invalid'));
  assert.ok(pulled<10);assert.ok(cancelled);assert.equal(x.adapter.getStatus().cacheEntries,0);
 }finally{x.adapter.close();}
});
test('malformed UTF-8 response fails closed and time reversal invalidates cache',async()=>{
 const x=fixture(async()=>new Response(new Uint8Array([0xc3,0x28]),{headers:{'Content-Type':'application/json'}}));
 try{await assert.rejects(x.adapter.details('movie',101),code('invalid'));}finally{x.adapter.close();}
 const y=fixture(async()=>json(movie));
 try{await y.adapter.details('movie',101);y.offline();y.tick(-1000);await assert.rejects(y.adapter.details('movie',101),code('network'));assert.equal(y.adapter.getStatus().cacheEntries,0);}finally{y.adapter.close();}
});
test('expired availability leaves memory by itself; details stay for their own period',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 let time=Date.parse('2026-12-04T10:00:00Z');const start=time,controller=new AbortController();
 const adapter=createTmdbAdapter({signal:controller.signal,token:'synthetic-fixture.token-payload.token-signature',now:()=>time,transport:async url=>json(url.includes('watch')?providers:movie)});
 try{
  await adapter.details('movie',101);await adapter.availability('movie',101,'NL');assert.equal(adapter.getStatus().cacheEntries,2);
  // Reading the status also cleans up, so turn the clock back before it.
  time=start+5*60*1000;t.mock.timers.tick(5*60*1000);time=start;assert.equal(adapter.getStatus().cacheEntries,1);
  time=start+15*60*1000;t.mock.timers.tick(15*60*1000);time=start;assert.equal(adapter.getStatus().cacheEntries,0);
 }finally{adapter.close();}
});
