// TMDB screens with fictional data in the shipped IndexedDB shell. Labels
// P1-P11 refer to docs/phase-5/tmdb-design.md. Every request outside the test
// server fails the run. This does not prove real CORS or a real token.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {APP} from '../js/config.js';
import {TMDB_NOTICE} from '../js/provider/tmdb-normalization.js';
import {TOKEN,REFUSED,answer} from './tmdb-fixtures.mjs';
import {fixture,form,data,unlock,create,go,lock,status,addFilm,password,openPanel,openTools,openDetail as openLines,closeDetail} from './browser-fixture.mjs';
const oldRoot=process.env.FILMS_0412_ROOT;assert.ok(oldRoot,'Archive version 0.41.2.');
const shots=process.env.FILMS_SCREENSHOT_DIR,FILM='Voorbeeldfilm Aurora';
const site=await fixture();
// Only made-up answers: TMDB is intercepted at the browser boundary, and every
// other outside request is refused and fails the probe.
async function session({width=390,serviceWorkers='allow',csp=null}={}){
 const context=await site.browser.newContext({viewport:{width,height:800},serviceWorkers,deviceScaleFactor:shots?2:1}),outside=[],errors=[],tmdb=[];
 await context.route(url=>!url.href.startsWith(site.origin+'/'),async route=>{
  const request=route.request(),url=request.url(),headers=request.headers();
  if(!/^https:\/\/(api\.themoviedb|image\.tmdb)\.org\//.test(url)){outside.push(request.method()+' '+url);return route.abort();}
  tmdb.push({method:request.method(),url,authorization:headers.authorization??null,cookie:headers.cookie??null,referer:headers.referer??null});
  const reply=answer(url,headers.authorization);
  if(reply)await route.fulfill({...reply,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization',...reply.headers}}).catch(()=>{});
 });
 if(csp)await context.route(site.url,async route=>{const r=await route.fetch(),body=(await r.text()).replace(/connect-src [^;]+/,csp);assert.ok(body.includes(csp));return route.fulfill({response:r,body});});
 const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 return {context,page,outside,errors,tmdb};
}
const block=page=>page.locator('#tmdb-lookup');
const settings=page=>page.locator('#tmdb-settings');
async function openSettings(page){await go(page,'settings');await page.locator('[data-action=settings-page-tmdb]').click();await settings(page).locator('button').first().waitFor();}
const save=page=>settings(page).getByRole('button',{name:'Opslaan en inschakelen'});
async function fillToken(page,token){await settings(page).locator('[name=tmdbToken]').fill(token);await settings(page).locator('[name=tmdbTerms]').check();}
async function enable(page){
 await openSettings(page);await fillToken(page,TOKEN);await save(page).click();
 await settings(page).getByText('Ingeschakeld. TMDB accepteert het token.').waitFor();
}
async function openTitle(page,title=FILM,kind='film'){
 await go(page,kind==='series'?'series':'library');
 await closeDetail(page);
 await page.locator('[data-'+kind+'-id]').filter({hasText:title}).first().click();await openLines(page);
 await block(page).locator('summary').first().click();
}
async function search(page,query,year=''){
 await block(page).locator('[name=tmdbQuery]').fill(query);await block(page).locator('[name=tmdbYear]').fill(year);
 await block(page).getByRole('button',{name:'Zoeken bij TMDB'}).click();
}
async function openDetail(page){
 await search(page,'Aurora');await block(page).getByRole('button',{name:'Gegevens bekijken van Voorbeeldfilm Aurora (2021)'}).click();
 await block(page).getByRole('heading',{name:'Volgens TMDB: Voorbeeldfilm Aurora'}).waitFor();
}
// Nothing from the provider may be left in the page after a wipe.
const gone=async page=>assert.doesNotMatch(await page.evaluate(()=>document.body.textContent),/verzonnen verhaal|Voorbeeldabonnement|Volgens TMDB|Gevonden bij TMDB/);
// Raw content of everything the browser keeps for this origin.
const stored=page=>page.evaluate(async()=>{
 const plain=x=>x instanceof ArrayBuffer||ArrayBuffer.isView(x)?Array.from(new Uint8Array(x.buffer??x)):x instanceof CryptoKey?'key':x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,plain(v)])):x;
 const databases={};
 for(const {name} of await indexedDB.databases()){
  const db=await new Promise((ok,no)=>{const r=indexedDB.open(name);r.onsuccess=()=>ok(r.result);r.onerror=no;});
  for(const store of db.objectStoreNames)databases[name+'/'+store]=await new Promise((ok,no)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>ok(r.result.map(plain));r.onerror=no;});
  db.close();
 }
 const caches_=[];for(const k of await caches.keys())for(const r of await (await caches.open(k)).keys())caches_.push(r.url);
 return JSON.stringify({databases,local:{...localStorage},session:{...sessionStorage},caches:caches_.sort()});
});
const probes={
 async 'P1, P5, P7 zoeken en bekijken: vaste verzoeken, kluis byte-identiek, bronvermelding'(){
  const {context,page,outside,errors,tmdb}=await session();
  await page.goto(site.url);await create(page);await addFilm(page,FILM);
  await openTitle(page);await block(page).getByText('Filmgegevens van TMDB staan uit op dit apparaat.').waitFor();
  await block(page).getByRole('button',{name:'Naar instellingen'}).click();await settings(page).waitFor();
  assert.equal(await page.locator('#tmdb-notice').textContent(),TMDB_NOTICE);
  assert.deepEqual(tmdb,[],'nothing goes out before the user switches it on');
  await enable(page);
  // The covers in the list ask first; opening a title then uses those pictures.
  await go(page,'library');await page.locator('#film-list img[data-cover]').waitFor();
  tmdb.length=0;const before=await stored(page),payload=JSON.stringify(await data(page));
  await openTitle(page);assert.equal(await block(page).locator('[name=tmdbQuery]').inputValue(),FILM);
  assert.equal(tmdb.length,0,'opening sends nothing');
  await openDetail(page);
  await block(page).getByRole('button',{name:'Aanbod bekijken'}).click();await block(page).getByText('Abonnement: Voorbeeldabonnement').waitFor();
  assert.match(await block(page).locator('#tmdb-offers').textContent(),/Bron: JustWatch, via TMDB .*Geen garantie/);
  assert.equal(await block(page).locator('#tmdb-results > .tmdb-credit [lang=en]').textContent(),TMDB_NOTICE);
  assert.equal(await block(page).locator('#tmdb-detail > .tmdb-credit [lang=en]').textContent(),TMDB_NOTICE);
  assert.equal(await block(page).getByRole('button',{name:/overnemen/i}).count(),0);
  assert.deepEqual(await block(page).locator('.tmdb-logo').evaluateAll(xs=>xs.map(x=>x.complete&&x.naturalWidth>0&&x.alt)),['TMDB','TMDB']);
  assert.deepEqual(tmdb.map(r=>new URL(r.url).pathname),['/3/search/movie','/3/movie/910001','/3/movie/910001/watch/providers']);
  const allowed=new Set(['query','language','include_adult','page','region','primary_release_year','append_to_response']);
  for(const r of tmdb){
   assert.equal(r.method,'GET');assert.equal(new URL(r.url).origin,'https://api.themoviedb.org');assert.ok(!r.url.includes('synthetic'));
   assert.equal(r.authorization,'Bearer '+TOKEN);assert.equal(r.cookie,null);assert.equal(r.referer,null);
   for(const k of new URL(r.url).searchParams.keys())assert.ok(allowed.has(k),k);
  }
  assert.equal(await stored(page),before);assert.equal(JSON.stringify(await data(page)),payload);
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P2 token en instellingen: niet in kluis, export, back-up, adresbalk of beeld; gelijktijdig opslaan'(){
  const {context,page,outside,errors}=await session();
  await page.goto(site.url);await create(page);await addFilm(page,FILM);
  await page.evaluate(()=>globalThis.appContext.updateAppDeviceSettings(s=>({...s,other:'keep'})));
  await openSettings(page);
  // Wrong codes are explained and never stored.
  const own=()=>page.evaluate(()=>globalThis.appContext.getAppDeviceSettings());
  for(const [wrong,text] of [['0123456789abcdef0123456789abcdef',/Dit is de korte API-sleutel/],['onzin',/geen geldig API-leestoken/],[REFUSED,/TMDB accepteert het token niet/]]){
   await fillToken(page,wrong);await save(page).click();await settings(page).getByText(text).waitFor();assert.deepEqual(await own(),{other:'keep'});
  }
  assert.equal(await settings(page).locator('[name=tmdbToken]').inputValue(),REFUSED,'a refused code can be corrected');
  await fillToken(page,'Bearer '+TOKEN+'  ');
  await Promise.all([save(page).click(),page.evaluate(()=>globalThis.appContext.updateAppDeviceSettings(s=>({...s,second:'keep'})))]);
  await settings(page).getByText('Ingeschakeld. TMDB accepteert het token.').waitFor();
  await settings(page).getByRole('button',{name:'Verbinding testen'}).click();await settings(page).getByText('De verbinding met TMDB werkt.').waitFor();
  await settings(page).locator('[name=tmdbRegion]').selectOption('DE');await settings(page).getByText('Land opgeslagen.').waitFor();
  assert.deepEqual(await own(),{other:'keep',second:'keep',tmdb:{enabled:true,token:TOKEN,region:'DE'}});
  assert.ok(!(await stored(page)).includes(TOKEN));assert.ok(!JSON.stringify(await data(page)).includes(TOKEN));
  assert.ok(!page.url().includes(TOKEN));assert.ok(!(await page.content()).includes(TOKEN));
  await go(page,'overview');await openTools(page);
  const [json]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Persoonlijke JSON exporteren'}).click()]);
  assert.ok(!(await readFile(await json.path(),'utf8')).includes(TOKEN));
  await go(page,'settings');await page.locator('[data-action=settings-page-backup]').click();
  const [backup]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action=save-backup]').click()]);
  const file=await readFile(await backup.path(),'utf8');assert.ok(!file.includes(TOKEN)&&!/device|tmdb/i.test(Object.keys(JSON.parse(file)).join()));
  await page.locator('[data-action=reveal]').click();
  await openTitle(page);await openDetail(page);await block(page).getByRole('button',{name:'Aanbod bekijken'}).click();
  await block(page).getByText(/TMDB heeft geen aanbodgegevens voor Duitsland/).waitFor();
  await openSettings(page);await settings(page).getByRole('button',{name:'Uitschakelen en token wissen'}).click();await settings(page).getByText(/Uitgeschakeld/).waitFor();
  assert.deepEqual(await own(),{other:'keep',second:'keep'});await gone(page);
  await openTitle(page);await block(page).getByText('Filmgegevens van TMDB staan uit op dit apparaat.').waitFor();
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P3 herstelbestanden in de IndexedDB-opslag: de drie instellingenkopieën bevatten het token, alleen versleuteld'(){
  const {context,page,outside,errors}=await session();
  await page.goto(site.url);await create(page);await enable(page);await go(page,'library');
  // Another writer changed the stored record: the next write is refused.
  await page.evaluate(prefix=>new Promise((ok,no)=>{const r=indexedDB.open('pwa-core-vault:'+prefix);r.onerror=no;r.onsuccess=()=>{
   const db=r.result,tx=db.transaction(db.objectStoreNames[0],'readwrite'),cursor=tx.objectStore(db.objectStoreNames[0]).openCursor();
   cursor.onsuccess=()=>{const c=cursor.result;if(!c)return;c.update({...c.value,revision:crypto.randomUUID()});c.continue();};
   tx.oncomplete=()=>{db.close();ok();};tx.onabort=no;};}),APP.storagePrefix);
  await openPanel(page,'film-add-panel');await page.locator('#film-add [name=title]').fill('Conflict');await page.locator('#film-add [type=submit]').click();
  const save=async action=>{const [file]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action='+action+']').click()]);return [file.suggestedFilename(),await readFile(await file.path(),'utf8')];};
  const files=[await save('export-vault'),await save('export-device')];
  await page.locator('[data-action=prepare-conflict]').click();await page.locator('[data-action=save-conflict-0]').waitFor();
  for(let i=0;i<4;i++)files.push(await save('save-conflict-'+i));
  const found=await page.evaluate(async({files,password,token})=>{
   const c=await import('./js/core/crypto.js'),env=JSON.parse(files[0][1]);
   const key=await c.unwrapDataKey(env.wrappedKey,await c.passwordKey(password,c.b64ToBytes(env.kdf.salt),env.kdf.iterations)),out={};
   for(const [name,text] of files){const box=JSON.parse(text);out[name]=[text.includes(token),JSON.stringify(await c.decryptJSON(box.payload??box,key)).includes(token)];}
   return out;
  },{files,password,token:TOKEN});
  // [readable in the file, present after decryption]
  assert.deepEqual(found,{'kluis-herstel.json':[false,false],'apparaatinstellingen-herstel.json':[false,true],'kluis-conflict-lokaal.json':[false,false],
   'apparaatinstellingen-conflict-lokaal.json':[false,true],'kluis-conflict-opslag.json':[false,false],'apparaatinstellingen-conflict-opslag.json':[false,true]});
  assert.deepEqual(outside,[]);// Only the refused write itself is reported.
  assert.deepEqual(errors,['De IndexedDB-kluisopslag is niet beschikbaar of niet bevestigd.']);await context.close();
 },
 async 'P4 wissen: ander venster, navigatie, instellingen, sluiten, vergrendelen, verlopen en een laat antwoord'(){
  const {context,page,outside,errors}=await session();
  const other=await context.newPage();await other.goto(site.origin+'/blank/');
  await (await context.newCDPSession(page)).send('Emulation.setFocusEmulationEnabled',{enabled:false});
  await page.bringToFront();
  // Catch the two expiry timers of the block so that they can run at once.
  await page.addInitScript(()=>{const real=globalThis.setTimeout;globalThis.setTimeout=(f,ms,...a)=>{if(ms===900000&&String(f).includes('focused'))globalThis.expireAll=f;if(ms>240000&&String(f).includes('Het aanbod is verlopen'))globalThis.expireOffers=f;return real(f,ms,...a);};});
  await page.goto(site.url);await create(page);await addFilm(page,FILM);await enable(page);
  const wiped=()=>block(page).getByText('De gegevens van TMDB zijn gewist.',{exact:true}).waitFor();
  await openTitle(page);await openDetail(page);
  await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());await page.waitForTimeout(100);await gone(page);
  await page.bringToFront();await page.waitForFunction(()=>document.hasFocus());await wiped();
  await block(page).getByRole('button',{name:'Opnieuw zoeken'}).click();await block(page).getByRole('heading',{name:'Gevonden bij TMDB'}).waitFor();
  // Leave while a request is on its way: the late answer must not appear.
  await search(page,'nog een vraag');await block(page).getByText('Geen resultaten. Pas de titel of het jaar aan.').waitFor();
  await page.evaluate(()=>{const q=document.querySelector('[name=tmdbQuery]');q.value='Aurora';document.querySelector('#tmdb-search').requestSubmit();});
  await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());await page.waitForTimeout(1300);await gone(page);
  await page.bringToFront();await page.waitForFunction(()=>document.hasFocus());await wiped();
  await block(page).getByRole('button',{name:'Opnieuw zoeken'}).click();await openDetail(page);
  await block(page).getByRole('button',{name:'Aanbod bekijken'}).click();await block(page).getByText('Abonnement: Voorbeeldabonnement').waitFor();
  await page.evaluate(()=>globalThis.expireOffers());await block(page).getByText('Het aanbod is verlopen en gewist.').waitFor();
  assert.equal(await block(page).getByText('Voorbeeldabonnement').count(),0);
  await page.evaluate(()=>globalThis.expireAll());await wiped();await gone(page);
  await block(page).getByRole('button',{name:'Opnieuw zoeken'}).click();await openDetail(page);
  await block(page).getByRole('button',{name:'Sluiten en wissen'}).click();
  // The toggle event of a details element follows the click a moment later.
  await page.waitForFunction(()=>!document.querySelector('#tmdb-lookup > .stack').childElementCount,null,{timeout:1000});await gone(page);assert.equal(await block(page).evaluate(e=>e.open),false);
  for(const leave of [()=>go(page,'overview'),()=>go(page,'settings')]){await openTitle(page);await openDetail(page);await leave();await gone(page);}
  await openTitle(page);await openDetail(page);await lock(page);await gone(page);
  await status(page);await unlock(page);await gone(page);
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P6 fouten: veilige meldingen, de bibliotheek blijft werken'(){
  const {context,page,outside,errors,tmdb}=await session();
  await page.goto(site.url);await create(page);await addFilm(page,FILM);await enable(page);await openTitle(page);
  const message=block(page).locator('#tmdb-status');
  for(const [query,text] of [['http500','Geen verbinding met TMDB.'],['http401','TMDB accepteert het token niet.'],['http403','TMDB accepteert het token niet.'],['http404','TMDB kent deze titel niet meer.'],['kapot','TMDB gaf een antwoord dat de app niet vertrouwt.'],['traag','TMDB reageert te traag.'],['limiet','TMDB vraagt om te wachten.']]){
   await search(page,query);await message.filter({hasText:text}).waitFor({timeout:15000});
   assert.doesNotMatch(await page.evaluate(()=>document.body.textContent),/RAW-BODY|synthetic/);
  }
  const sent=tmdb.length;
  // The wait also holds in a new session of the block.
  await block(page).locator('summary').first().click();await block(page).locator('summary').first().click();
  await search(page,'Aurora');await message.filter({hasText:'TMDB vraagt om te wachten.'}).waitFor();
  assert.equal(tmdb.length,sent);
  await context.setOffline(true);await addFilm(page,'Tijdens een storing');await context.setOffline(false);
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P8 bediening: 320 tot 1280 px, alle thema’s, toetsenbord, namen en focus; serie met seizoen'(){
  const {context,page,outside,errors}=await session({width:320});
  await page.goto(site.url);await create(page);await addFilm(page,FILM);
  await go(page,'series');await openPanel(page,'series-add-panel');await page.locator('#series-add [name=title]').fill('Voorbeeldserie Atlas');await page.locator('#series-add [type=submit]').click();
  await page.locator('[data-series-id]').filter({hasText:'Voorbeeldserie Atlas'}).waitFor();
  const fits=async what=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,what);
  const shot=async(name,part=settings)=>{if(!shots)return;const size=page.viewportSize();await page.setViewportSize({width:size.width,height:2600});await part(page).screenshot({path:shots+'/'+name+'.png'});await page.setViewportSize(size);};
  await openSettings(page);await fits('settings off');await shot('instellingen-uit');
  // Keyboard focus stays in the panel while it is rebuilt.
  const active=()=>page.evaluate(()=>document.activeElement.name||document.activeElement.textContent);
  const press=async(name,done)=>{await settings(page).getByRole('button',{name}).focus();await page.keyboard.press('Enter');await settings(page).getByText(done).waitFor();};
  await fillToken(page,TOKEN);await press('Opslaan en inschakelen','Ingeschakeld. TMDB accepteert het token.');assert.equal(await active(),'Aan op dit apparaat');
  await press('Verbinding testen','De verbinding met TMDB werkt.');assert.equal(await active(),'Verbinding testen');
  await settings(page).locator('[name=tmdbRegion]').focus();await settings(page).locator('[name=tmdbRegion]').selectOption('BE');await settings(page).getByText('Land opgeslagen.').waitFor();assert.equal(await active(),'tmdbRegion');
  await press('Uitschakelen en token wissen',/Uitgeschakeld/);assert.equal(await active(),'Uit op dit apparaat');
  await enable(page);await shot('instellingen-aan');
  await go(page,'library');await page.locator('[data-film-id]').first().click();await openLines(page);
  // From here with the keyboard alone.
  await block(page).locator('summary').first().focus();await page.keyboard.press('Enter');await block(page).locator('[name=tmdbQuery]').waitFor();
  await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Enter');
  await block(page).getByText(/Geen resultaten|resultaten voor|resultaat voor/).waitFor();
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Gevonden bij TMDB');
  await block(page).getByRole('button',{name:'Opnieuw zoeken'}).focus();await page.keyboard.press('Enter');assert.equal(await active(),'tmdbQuery');
  await block(page).getByRole('heading',{name:'Gevonden bij TMDB'}).focus();
  await page.keyboard.press('Tab');assert.match(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),/^Gegevens bekijken van /);
  await page.keyboard.press('Enter');await block(page).getByRole('heading',{name:/^Volgens TMDB/}).waitFor();
  assert.match(await page.evaluate(()=>document.activeElement.textContent),/^Volgens TMDB/);
  await page.keyboard.press('Tab');await page.keyboard.press('Enter');await block(page).getByText('Abonnement: Voorbeeldabonnement').waitFor();
  assert.equal(await block(page).locator('input:not([aria-label])').evaluateAll(xs=>xs.every(x=>x.labels.length===1)),true);
  for(const theme of ['light','dark','black']){
   await page.evaluate(t=>{document.documentElement.dataset.pwaTheme=t;},theme);
   for(const width of [320,390,768,1280]){await page.setViewportSize({width,height:800});await fits(theme+' '+width);}
   const ratio=await block(page).evaluate(root=>{
    const rgb=c=>c.match(/[\d.]+/g).map(Number),lum=c=>{const [r,g,b]=rgb(c).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
    const back=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor,p=rgb(c);if(p.length<4||p[3]===1)return c;}return 'rgb(255,255,255)';};
    return Math.min(...[...root.querySelectorAll('p,dt,dd,li,h3,h4,strong')].map(e=>{const a=lum(getComputedStyle(e).color),b=lum(back(e));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}));
   });
   assert.ok(ratio>=4.5,theme+' contrast '+ratio);
   await page.setViewportSize({width:390,height:800});await shot('film-'+theme,block);
  }
  await page.setViewportSize({width:320,height:800});await openTitle(page,'Voorbeeldserie Atlas','series');
  await search(page,'Atlas');await block(page).getByRole('button',{name:/Voorbeeldserie Atlas/}).click();
  await block(page).getByRole('button',{name:'Seizoen 1 bekijken'}).click();await block(page).getByText('Niet vastgesteld of deze lijst volledig is.').waitFor();
  await block(page).getByText('Aflevering 2: Voorbeeldaflevering Twee').click();await fits('series');await shot('serie',block);
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P9 CSP: alleen de twee vaste TMDB-adressen zijn open, en geen afbeelding rechtstreeks van buiten'(){
  const {context,page,outside,tmdb}=await session({serviceWorkers:'block'});await page.goto(site.url);
  const urls=['https://api.themoviedb.org/3/configuration','https://image.tmdb.org/t/p/w342/fictional-aurora.png','https://www.themoviedb.org/','https://example.com/','http://api.themoviedb.org/3/configuration'];
  assert.deepEqual(await page.evaluate(urls=>Promise.all(urls.map(u=>fetch(u).then(()=>true,()=>false))),urls),[true,true,false,false,false]);
  assert.equal(await page.evaluate(u=>new Promise(r=>{const i=new Image();i.onload=()=>r('load');i.onerror=()=>r('error');i.src=u;}),urls[1]),'error');
  assert.deepEqual(outside,[]);assert.equal(tmdb.length,2);await context.close();
 },
 async 'P10 posters: juiste titel, bron erbij, niets bewaard, weg bij ander venster, vergrendelen en uitschakelen'(){
  const {context,page,outside,errors,tmdb}=await session();
  const other=await context.newPage();await other.goto(site.origin+'/blank/');
  await (await context.newCDPSession(page)).send('Emulation.setFocusEmulationEnabled',{enabled:false});await page.bringToFront();
  await page.goto(site.url);await create(page);
  const names=[FILM,'Voorbeeldfilm Dubbel','Voorbeeldfilm Bekend','Voorbeeldfilm Kapot','Voorbeeldfilm Kaal','Bestaat niet bij TMDB'];
  for(const name of names)await addFilm(page,name);
  await page.setViewportSize({width:390,height:1800});
  // One film far below the others, so that it starts out of view.
  await page.evaluate(()=>{
   const far=globalThis.appContext.data.mediaTitles.find(t=>t.title==='Voorbeeldfilm Bekend'),sheet=new CSSStyleSheet();
   sheet.replaceSync('#film-list :has(> [data-film-id="'+far.id+'"]){order:99;margin-top:3000px}');document.adoptedStyleSheets=[sheet];
  });
  const images=page.locator('#film-list img[data-cover]'),far=page.locator('[data-film-id]').filter({hasText:'Voorbeeldfilm Bekend'});
  const shown=()=>images.evaluateAll(xs=>xs.map(x=>globalThis.appContext.data.mediaTitles.find(t=>t.id===x.dataset.cover).title+(x.complete&&x.naturalWidth===342&&x.alt===''&&x.className==='cover'?'':' BROKEN')));
  const wait=n=>page.waitForFunction(n=>document.querySelectorAll('#film-list img[data-cover]').length===n,n);
  // How many fit on the screen afterwards depends on scrolling; this one always does.
  const back=()=>page.waitForFunction(title=>[...document.querySelectorAll('#film-list img[data-cover]')].some(x=>globalThis.appContext.data.mediaTitles.find(t=>t.id===x.dataset.cover).title===title),FILM);
  const library=async()=>{await go(page,'overview');await go(page,'library');await page.evaluate(()=>scrollTo(0,0));};
  await library();await page.waitForTimeout(500);assert.deepEqual(await shown(),[]);assert.deepEqual(tmdb,[],'nothing goes out while TMDB is off');
  await enable(page);tmdb.length=0;const before=await stored(page);
  await go(page,'library');await page.evaluate(()=>scrollTo(0,0));await wait(1);await page.waitForTimeout(800);
  assert.deepEqual(await shown(),[FILM],'remakes without a year, SVG, no poster and unknown titles keep the drawn cover');
  const asked=()=>tmdb.filter(r=>r.url.includes('/search/')).map(r=>new URL(r.url).searchParams.get('query'));
  assert.ok(!asked().includes('Voorbeeldfilm Bekend'),'only titles in view are looked up');
  assert.deepEqual(asked().sort(),names.filter(n=>n!=='Voorbeeldfilm Bekend').sort());
  for(const r of tmdb){assert.equal(r.referer,null);assert.equal(r.cookie,null);if(r.url.includes('image.tmdb.org'))assert.equal(r.authorization,null);}
  assert.equal(await page.locator('#app-root > .tmdb-credit [lang=en]').textContent(),TMDB_NOTICE);
  // Scrolling brings the far one; drawing again does not ask again.
  await far.scrollIntoViewIfNeeded();await wait(2);
  const sent=tmdb.length;await library();await wait(2);await page.waitForTimeout(300);assert.equal(tmdb.length,sent);
  assert.equal(await stored(page),before,'nothing is kept on the device');
  // Another window: pictures away at once, back by themselves afterwards.
  await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());await wait(0);assert.equal(await page.locator('#app-root > .tmdb-credit').count(),0);
  assert.equal(await page.locator('#film-list svg[data-cover]').count(),names.length);
  await page.bringToFront();await page.waitForFunction(()=>document.hasFocus());await back();
  // Offline keeps the drawn cover; the connection back brings the picture.
  await context.setOffline(true);await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());await page.bringToFront();await page.waitForTimeout(1200);await wait(0);
  await context.setOffline(false);await back();
  // Switching off wipes, also the memory, and asks nothing any more.
  await openSettings(page);await settings(page).getByRole('button',{name:'Uitschakelen en token wissen'}).click();await settings(page).getByText(/Uitgeschakeld/).waitFor();
  const last=tmdb.length;await library();await page.waitForTimeout(500);assert.deepEqual(await shown(),[]);assert.equal(tmdb.length,last);
  await enable(page);await library();await back();await lock(page);assert.equal(await page.locator('img[data-cover]').count(),0);
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P12 importbestand kiezen bij terugkeer lukt altijd, met TMDB uit en aan'(){
  const {context,page,outside,errors}=await session();
  const other=await context.newPage();await other.goto(site.origin+'/blank/');
  await (await context.newCDPSession(page)).send('Emulation.setFocusEmulationEnabled',{enabled:false});await page.bringToFront();
  // High enough for the covers and the import form together.
  await page.setViewportSize({width:390,height:1800});
  await page.goto(site.url);await create(page);await addFilm(page,FILM);
  await page.waitForTimeout(600);
  const text=await page.evaluate(async()=>{const {encodePortable}=await import('./js/data/portability.js');const d=structuredClone(globalThis.appContext.data);delete d.__pwaSync;return encodePortable(d);});
  // The app reads the TMDB setting within milliseconds after Core lets the user
  // in again, so choose at that moment.
  const rounds=async()=>{
   await go(page,'overview');await openTools(page);
   for(let i=0;i<24;i++){
    await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());
    await page.evaluate(({text,delay})=>{
     const choose=()=>{
      const files=new DataTransfer(),input=document.querySelector('#portable-file');files.items.add(new File([text],'x.json',{type:'application/json'}));
      input.files=files.files;input.dispatchEvent(new Event('change'));
     };
     const poll=()=>{if(globalThis.appContext.getExternalRequestSignal().aborted)setTimeout(poll,0);else setTimeout(choose,delay);};poll();
    },{text,delay:i%12});
    await page.bringToFront();
    const result=await page.waitForFunction(()=>document.querySelector('#portable-status').textContent.match(/gereed|geweigerd|onderbroken/)?.[0]);
    assert.equal(await result.jsonValue(),'gereed','round '+i);
    await page.evaluate(()=>{const input=document.querySelector('#portable-file');input.value='';input.dispatchEvent(new Event('change'));});
   }
  };
  await rounds();await enable(page);await rounds();
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 },
 async 'P11 upgrade vanaf 0.41.2: kluis en instellingen gelijk'(){
  const {context,page,outside,errors}=await session();
  site.root=oldRoot;
  try{
   await page.goto(site.url);await create(page);await addFilm(page,'Film van 0.41.2');
   await page.evaluate(async()=>{const c=globalThis.appContext;await c.setDeviceSettings({...await c.getDeviceSettings(),autoLockMinutes:10});await c.updateAppDeviceSettings(s=>({...s,other:'keep'}));});
   assert.ok((await page.evaluate(()=>caches.keys())).includes('shell:/films/:0.41.2'));
  }finally{site.root='.';}
  const read=()=>page.evaluate(async()=>JSON.stringify([globalThis.appContext.data,await globalThis.appContext.getDeviceSettings(),await globalThis.appContext.getAppDeviceSettings()]));
  const before=await read();await lock(page);const raw=JSON.parse(await stored(page));
  await page.evaluate(async()=>(await navigator.serviceWorker.getRegistration()).update());
  await page.locator('#update-banner').waitFor();await Promise.all([page.waitForEvent('framenavigated'),page.locator('#update-btn').click()]);
  await form(page,'open').waitFor();assert.deepEqual(JSON.parse(await stored(page)).databases,raw.databases);
  await unlock(page);assert.equal(await read(),before);
  await page.waitForFunction(async v=>(await caches.keys()).includes('shell:/films/:'+v),APP.version);
  await enable(page);await openTitle(page,'Film van 0.41.2');await search(page,'Aurora');await block(page).getByRole('heading',{name:'Gevonden bij TMDB'}).waitFor();
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();
 }
};
let failed=0;
try{
 // P11 changes the served version, so it runs alone and last.
 const run=async([name,probe])=>{try{await probe();console.log('PASS: '+name);}catch(e){failed++;console.log('FAIL: '+name+'\n'+e.stack);}finally{site.transform=null;}};
 const all=Object.entries(probes).filter(([name])=>!process.env.TMDB_PROBE||name.startsWith(process.env.TMDB_PROBE+' ')||name.startsWith(process.env.TMDB_PROBE+','));
 for(const x of all)await run(x);
}finally{await site.close();}
process.exitCode=failed?1:0;
