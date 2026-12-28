// Deliberately fictional TMDB-shaped answers for tests. IDs, names and offers do
// not exist. Nothing here reaches the network.
import {deflateSync} from 'node:zlib';
export const TOKEN='synthetic-header.synthetic-payload.synthetic-signature';
export const REFUSED='refused--header.synthetic-payload.synthetic-signature';
const movie={id:910001,title:'Voorbeeldfilm Aurora',original_title:'Aurora fixture',release_date:'2021-03-01',poster_path:'/fictional-aurora.png',overview:'Een verzonnen verhaal over een onderzoeksreis.',runtime:94,vote_count:5000,genres:[{name:'Avontuur'}],production_countries:[{iso_3166_1:'NL'}],original_language:'nl',credits:{cast:[{name:'Voorbeeldacteur A'}],crew:[{name:'Voorbeeldregisseur B',job:'Director'}]}};
const other={id:910002,title:'Voorbeeldfilm Aurora',release_date:'2019-01-01',poster_path:null,overview:null,runtime:null};
const episodes=[{id:920101,season_number:1,episode_number:1,name:'Voorbeeldaflevering Een',air_date:'2022-01-01',runtime:42,overview:'Een verzonnen begin.'},{id:920102,season_number:1,episode_number:2,name:'Voorbeeldaflevering Twee',air_date:null,runtime:null}];
const season={id:920010,season_number:1,name:'Voorbeeldseizoen',air_date:'2022-01-01',episodes};
const series={id:920001,name:'Voorbeeldserie Atlas',original_name:'Atlas fixture',first_air_date:'2022-01-01',poster_path:'/fictional-atlas.png',overview:'Een verzonnen serie over een kaartenmaker.',genres:[{name:'Drama'}],origin_country:['BE'],original_language:'nl',status:'Returning Series',seasons:[{id:season.id,season_number:1,name:season.name,air_date:season.air_date,episode_count:2}],created_by:[{name:'Voorbeeldmaker C'}]};
const offer=(provider_id,provider_name)=>({provider_id,provider_name});
const regions={NL:{flatrate:[offer(9901,'Voorbeeldabonnement')],free:[offer(9902,'Voorbeeld gratis')],ads:[offer(9903,'Voorbeeld met advertenties')],rent:[offer(9904,'Voorbeeld huur')],buy:[offer(9905,'Voorbeeld koop')]},BE:{flatrate:[],rent:[],buy:[]}};
const json=(value,status=200,headers={})=>({status,headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(value)});
const text=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('nl-NL').trim();
// Popular remakes: only a year tells them apart. And one far better known film.
const extra=[
 {id:910003,title:'Voorbeeldfilm Dubbel',release_date:'1994-05-01',poster_path:'/fictional-dubbel-oud.png',vote_count:9000},
 {id:910004,title:'Voorbeeldfilm Dubbel',release_date:'2019-05-01',poster_path:'/fictional-dubbel-nieuw.png',vote_count:8000},
 {id:910005,title:'Voorbeeldfilm Bekend',release_date:'2020-05-01',poster_path:'/fictional-bekend.png',vote_count:9000},
 {id:910006,title:'Voorbeeldfilm Bekend',release_date:'2012-05-01',poster_path:'/fictional-onbekend.png',vote_count:3},
 {id:910007,title:'Voorbeeldfilm Kapot',release_date:'2012-05-01',poster_path:'/fictional-svg.png'},
 {id:910008,title:'Voorbeeldfilm Kaal',release_date:'2012-05-01',poster_path:null}];
const crc=bytes=>{let c=~0;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=c&1?c>>>1^0xedb88320:c>>>1;}return ~c>>>0;};
function png(width,height,[r,g,b]){
 const chunk=(name,data)=>{const x=Buffer.concat([Buffer.from(name),data]),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(x));return Buffer.concat([size,x,sum]);};
 const head=Buffer.alloc(13);head.writeUInt32BE(width);head.writeUInt32BE(height,4);head.set([8,2,0,0,0],8);
 const rows=Buffer.concat(Array.from({length:height},(_,y)=>Buffer.concat([Buffer.from([0]),Buffer.concat(Array.from({length:width},(_,x)=>Buffer.from((x+y)%40<20?[r,g,b]:[r>>1,g>>1,b>>1])))])));
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
}
const pictures={'/fictional-aurora.png':png(342,513,[200,90,60]),'/fictional-atlas.png':png(342,513,[60,110,190]),'/fictional-dubbel-oud.png':png(342,513,[90,150,80]),'/fictional-dubbel-nieuw.png':png(342,513,[80,150,150]),
 '/fictional-bekend.png':png(342,513,[150,80,160]),'/fictional-svg.png':Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')};
const words=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('nl-NL').trim();
// The answer TMDB would give: {status,headers,body}, or null for no answer.
export function answer(url,authorization){
 const u=new URL(url),p=u.pathname,q=u.searchParams;
 if(u.origin==='https://image.tmdb.org'){
  const picture=pictures[p.replace(/^\/t\/p\/w(342|500)/,'')];
  return picture?{status:200,headers:{'Content-Type':'image/png'},body:picture}:json({},404);
 }
 if(u.origin!=='https://api.themoviedb.org')throw Error('Unexpected address: '+url);
 if(authorization!=='Bearer '+TOKEN)return json({secret:'RAW-BODY'},401);
 if(p==='/3/search/movie'||p==='/3/search/tv'){
  const isMovie=p.endsWith('/movie'),query=words(q.get('query')),year=q.get(isMovie?'primary_release_year':'first_air_date_year');
  if(q.get('page')!=='1'||q.get('language')!=='nl-NL'||q.get('include_adult')!=='false'||!query)return json({},400);
  if(/^http\d+$/.test(query))return json({secret:'RAW-BODY'},Number(query.slice(4)));
  if(query==='kapot')return {...json({}),body:'{RAW-BODY'};
  if(query==='traag')return null;
  if(query==='limiet')return json({},429,{'Retry-After':'30'});
  const rows=(isMovie?[movie,other,...extra]:[series]).filter(x=>words(x.title??x.name).includes(query)&&(!year||(x.release_date??x.first_air_date).startsWith(year+'-')));
  return json({page:1,total_pages:rows.length?1:0,results:rows});
 }
 for(const x of [movie,other,...extra])if(p==='/3/movie/'+x.id)return json(x);
 if(p==='/3/tv/'+series.id)return json(series);
 if(p==='/3/tv/'+series.id+'/season/1')return json(season);
 for(const e of episodes)if(p==='/3/tv/'+series.id+'/season/1/episode/'+e.episode_number)return json(e);
 for(const [path,id] of [['movie',movie.id],['movie',other.id],['tv',series.id]])if(p==='/3/'+path+'/'+id+'/watch/providers')return json({id,results:id===other.id?{}:regions});
 if(p==='/3/configuration')return json({images:{secure_base_url:'https://image.tmdb.org/t/p/',poster_sizes:['w92','w342','w500']}});
 return json({},404);
}
// The same answers as a fetch replacement for the Node tests.
export async function transport(url,init){
 const a=answer(url,init.headers?.Authorization);
 return a?new Response(a.body,{status:a.status,headers:a.headers}):new Promise(()=>{});
}
