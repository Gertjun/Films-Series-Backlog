// A sync that brings nothing new must not cost unsaved input, also when the
// synced lists come back in another order (PWA-Core D36, repair round 2).
// Real focus loss, two devices and a synthetic GitHub. Synthetic data only.
// Needs a Core that keeps the view: 1.12.1 or later.
import assert from 'node:assert/strict';
import {fixture,form,create,go,lock,unlock,addFilm,until,password,openPanel,openTools} from './browser-fixture.mjs';
const site=await fixture(),only=process.env.ONLY;let failed=0,passed=0;
const connection={owner:'fixture',repo:'data',token:'synthetic-token-only'},half='Half getypt';
// put: undefined works, 'lost' stores the file but its answer never arrives,
// 'hold' never answers.
const github=()=>({content:null,serial:1,gets:0,puts:0,put:undefined});
async function device(remote){
 const context=await site.browser.newContext({viewport:{width:1280,height:800}});
 await context.route(url=>!url.href.startsWith(site.origin+'/'),async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.origin!=='https://api.github.com')return route.abort();
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  const reply=(code,json)=>route.fulfill({status:code,headers,contentType:'application/json',body:JSON.stringify(json)}).catch(()=>{});
  if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
  if(request.method()==='PUT'){
   remote.puts++;if(remote.put==='hold')return;
   remote.content=JSON.parse(request.postData()).content;remote.serial++;
   return remote.put==='lost'?route.abort():reply(200,{content:{sha:'s'+remote.serial}});
  }
  if(url.pathname==='/repos/fixture/data')return reply(200,{private:true,default_branch:'main'});
  remote.gets++;return remote.content===null?reply(404,{}):reply(200,{sha:'s'+remote.serial,encoding:'base64',content:remote.content});
 });
 const other=await context.newPage();await other.goto(site.origin+'/blank/');
 const page=await context.newPage();page.setDefaultTimeout(10000);page.on('dialog',d=>d.accept());
 await (await context.newCDPSession(page)).send('Emulation.setFocusEmulationEnabled',{enabled:false});
 await page.bringToFront();await page.goto(site.url);
 const hide=hidden=>page.evaluate(hidden=>{Object.defineProperty(document,'hidden',{configurable:true,value:hidden});document.dispatchEvent(new Event('visibilitychange'));},hidden);
 return {context,page,remote,
  async leave(){await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());await page.waitForTimeout(100);},
  // A return after more than 30 seconds: the shell then syncs by itself.
  async later(){await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+40000;});await hide(true);},
  async back(){await hide(false);await page.bringToFront();await page.waitForFunction(()=>document.hasFocus());}};
}
const visible=async page=>{await page.waitForFunction(()=>document.querySelector('#app-root')?.checkVisibility());await page.waitForTimeout(300);};
const wait=async(page,test,what)=>{for(let i=0;i<100;i++){if(test())return;await page.waitForTimeout(100);}throw Error('Never happened: '+what);};
async function syncNow({page,remote}){
 const {gets}=remote;await go(page,'settings');await page.locator('[data-action=settings-page-sync]').click();
 await page.locator('[data-action=settings-sync-now]').click();await wait(page,()=>remote.gets>gets,'fetch');await page.getByText(/Synchronisatie bevestigd/).waitFor();await go(page,'overview');await visible(page);
}
// Only the syncs of this probe: no automatic one in between.
async function manual(page){
 for(let i=0;;i++){
  await visible(page);
  try{await page.evaluate(async()=>globalThis.appContext.setDeviceSettings({...await globalThis.appContext.getDeviceSettings(),autoSync:false}));return;}
  catch(e){if(i===10)throw e;} // a sync has just covered the app
 }
}
async function first(remote,titles){
 const a=await device(remote),{page}=a;await create(page);for(const title of titles)await addFilm(page,title);
 await go(page,'settings');await page.locator('[data-action=settings-page-sync]').click();await page.locator('[data-action=settings-sync-connection]').click();
 const link=form(page,'connection-settings');for(const [k,v] of Object.entries(connection))await link.locator('[name='+k+']').fill(v);
 await link.locator('[type=submit]').click();await page.getByText(/Verbinding opgeslagen/).waitFor();
 await page.locator('[data-action=sync-now]').click();await page.getByText(/Synchronisatie bevestigd/).waitFor();await go(page,'overview');await manual(page);return a;
}
async function second(remote){
 const b=await device(remote),{page}=b;await page.locator('details[data-fold=restoreRemote] summary').click();const get=form(page,'restoreRemote');
 for(const [k,v] of Object.entries({...connection,password}))await get.locator('[name='+k+']').fill(v);
 await get.locator('[type=submit]').click();await page.getByText(/Je kluis is teruggezet/).waitFor();await unlock(page);
 await manual(page);
 return b;
}
const draft=page=>page.locator('#film-add [name=title]');
const order=page=>page.evaluate(()=>Object.fromEntries(Object.entries(globalThis.appContext.data).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,v.map(r=>r.id)])));
// The app's own import format, with one film that is not in the vault yet.
const portable=page=>page.evaluate(async()=>{const {encodePortable}=await import('./js/data/portability.js'),{applyCommand}=await import('./js/domain/mutations.js');
 const d=structuredClone(globalThis.appContext.data);delete d.__pwaSync;return encodePortable(applyCommand(d,{type:'addTitle',mediaType:'movie',title:'Import'}).data);});
// What the user has in hand when the sync runs, and how to see it survived.
const inputs={
 async tekst(a){
  await go(a.page,'library');await openPanel(a.page,'film-add-panel');await draft(a.page).fill(half);
  return {leave:()=>a.leave(),async check(){assert.equal(await draft(a.page).count(),1,'library is gone');assert.equal(await draft(a.page).inputValue(),half,'typed text is gone');}};
 },
 async importbestand(a){
  await go(a.page,'overview');await openTools(a.page);const text=await portable(a.page);
  const [dialog]=await Promise.all([a.page.waitForEvent('filechooser'),a.page.locator('#portable-file').click()]);
  return {async leave(){await a.leave();await dialog.setFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from(text)});},
   check:()=>a.page.locator('#portable-commit').waitFor({timeout:4000}).catch(()=>{throw Error('chosen import file is gone');})};
 },
 // A preview that is already open must stay, and must still import.
 async 'open JSON-voorbeeld'(a){
  await go(a.page,'overview');await openTools(a.page);const buffer=Buffer.from(await portable(a.page));
  await a.page.locator('#portable-file').setInputFiles({name:'x.json',mimeType:'application/json',buffer});await a.page.locator('#portable-commit').waitFor();
  return {leave:()=>a.leave(),async check(){assert.equal(await a.page.locator('#portable-commit').count(),1,'open preview is gone');await a.page.locator('#portable-commit').click();await until(a.page,['Import']);}};
 },
 async 'open CSV-voorbeeld'(a){
  await go(a.page,'overview');await openTools(a.page);await a.page.locator('#csv-file').setInputFiles({name:'x.csv',mimeType:'text/csv',buffer:Buffer.from('X;Y\nImport;film')});
  await a.page.locator('#csv-map-title').selectOption('0');await a.page.locator('#csv-map-type').selectOption('1');await a.page.getByRole('button',{name:'Maak CSV-importvoorbeeld'}).click();
  return {leave:()=>a.leave(),async check(){assert.equal(await a.page.locator('#csv-commit').count(),1,'open preview is gone');assert.equal(await a.page.locator('#csv-map-title').inputValue(),'0');await a.page.locator('#csv-commit').click();await until(a.page,['Import']);}};
 }
};
async function returnAndSync(a,use){
 const {gets}=a.remote;await use.leave();await a.later();await a.back();
 await wait(a.page,()=>a.remote.gets>gets,'fetch');await a.page.getByText(/Synchronisatie bevestigd/).waitFor();await visible(a.page);
}
async function probe(name,run){
 if(only&&!name.includes(only))return;
 const open=[];
 try{await run(async made=>{const d=await made;open.push(d.context);return d;});passed++;console.log('PASS: '+name);}
 catch(e){failed++;console.log('FAIL: '+name+' | '+String(e.message).split('\n')[0]);}
 finally{for(const context of open)await context.close();}
}
const titles=['Film een','Film twee','Film drie'],added=['Film vier','Film vijf'];
try{
 await probe('Core #96: geweigerde wijziging en appinstellingen behouden automatische upload',async keep=>{
  const remote=github(),a=await keep(first(remote,titles)),{page}=a;
  await page.evaluate(async()=>{
   const ctx=globalThis.appContext;
   await ctx.setDeviceSettings({...await ctx.getDeviceSettings(),autoSync:true});
  });
  const before=remote.puts;
  await addFilm(page,'Automatisch opgeslagen');
  await page.evaluate(async()=>{
   const ctx=globalThis.appContext;
   try{await ctx.update(()=>{throw Error('synthetic refusal');});throw Error('unexpected success');}
   catch(e){if(e.message!=='synthetic refusal')throw e;}
   await ctx.updateAppDeviceSettings(previous=>({...previous}));
  });
  await page.waitForTimeout(20000);
  await wait(page,()=>remote.puts>before,'automatic upload');
  await wait(page,()=>remote.content!==null,'remote content');
  const b=await keep(second(remote));
  await until(b.page,['Automatisch opgeslagen']);
 });
 for(const [what,input] of Object.entries(inputs)){
  await probe('ander apparaat synchroniseert alleen: '+what+' blijft',async keep=>{
   const remote=github(),a=await keep(first(remote,titles)),b=await keep(second(remote));
   // A has seen the first upload of B, so below A only uploads and does not merge.
   await syncNow(b);await syncNow(a);const {length}=(await order(a.page)).mediaTitles;
   for(const title of added)await addFilm(a.page,title);await syncNow(a);
   assert.equal((await order(a.page)).mediaTitles.length,length+added.length);
   const {serial}=remote;await syncNow(b);assert.ok(remote.serial>serial,'the other device uploads again');
   await a.page.bringToFront();const use=await input(a);await returnAndSync(a,use);await use.check();
  });
  await probe('versturen komt aan, antwoord gaat verloren: '+what+' blijft',async keep=>{
   const remote=github(),a=await keep(first(remote,titles));for(const title of added)await addFilm(a.page,title);
   const {serial}=remote;remote.put='lost';
   if(what==='tekst')await go(a.page,'library'),await openPanel(a.page,'film-add-panel'),await draft(a.page).fill(half);
   await a.leave();await a.later();await a.back();
   await a.page.getByText(/Synchronisatie of statuscontrole niet bevestigd/).waitFor();assert.ok(remote.serial>serial,'the upload did arrive');
   await a.page.locator('[data-action=reveal]').click();await visible(a.page);
   if(what==='tekst')assert.equal(await draft(a.page).inputValue(),half);
   remote.put=undefined;const use=what==='tekst'?{leave:()=>a.leave(),check:async()=>assert.equal(await draft(a.page).inputValue(),half,'typed text is gone')}:await input(a);
   await returnAndSync(a,use);await use.check();
  });
 }
 // A vault written by an earlier version: same records, another order.
 await probe('kluis met een oude volgorde: eenmalig geordend bij openen, daarna blijft tekst staan',async keep=>{
  const remote=github(),a=await keep(first(remote,[...titles,...added]));
  await a.page.evaluate(()=>globalThis.appContext.update(d=>{for(const v of Object.values(d))if(Array.isArray(v))v.sort((x,y)=>x.id<y.id?1:-1);}));
  const old=await order(a.page),records=()=>a.page.evaluate(()=>JSON.stringify(Object.entries(globalThis.appContext.data).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,v.map(r=>JSON.stringify(r)).sort()])));
  const before=await records();
  await lock(a.page);await a.page.reload();await unlock(a.page);
  const now=await order(a.page);assert.notDeepEqual(now,old);assert.deepEqual(now,Object.fromEntries(Object.entries(old).map(([k,v])=>[k,[...v].sort()])));
  assert.equal(await records(),before,'only the order changes');
  await syncNow(a);const b=await keep(second(remote));await syncNow(b);await syncNow(a);await addFilm(a.page,'Film zes');await syncNow(a);await syncNow(b);
  await a.page.bringToFront();const use=await inputs.tekst(a);await returnAndSync(a,use);await use.check();
 });
 // What must still happen: real news appears.
 await probe('echt nieuwe film van een ander apparaat verschijnt',async keep=>{
  const remote=github(),a=await keep(first(remote,titles)),b=await keep(second(remote));
  await addFilm(b.page,'Film van elders');await syncNow(b);
  await a.page.bringToFront();const use=await inputs.tekst(a);await returnAndSync(a,use);
  await a.page.locator('#film-list .film-row').filter({hasText:'Film van elders'}).waitFor({timeout:4000});
 });
 await probe('alleen een gewijzigde status van een ander apparaat verschijnt',async keep=>{
  const remote=github(),a=await keep(first(remote,titles)),b=await keep(second(remote));
  await b.page.evaluate(async()=>{const {executeFilmAction}=await import('./js/domain/films.js');await executeFilmAction(globalThis.appContext,{type:'setMovieStatus',titleId:globalThis.appContext.data.mediaTitles.find(t=>t.title==='Film twee').id,status:'watched'});});
  await syncNow(b);await a.page.bringToFront();const use=await inputs.tekst(a);
  const row=a.page.locator('#film-list .film-row').filter({hasText:'Film twee'});assert.equal(await row.count(),1);
  await returnAndSync(a,use);assert.equal(await row.count(),0,'a seen film leaves the list');
  await a.page.locator('[data-view=seen]').first().click();await row.waitFor({timeout:4000});
 });
 for(const what of ['open JSON-voorbeeld','open CSV-voorbeeld']){
  await probe('echt nieuwe film van een ander apparaat: '+what+' vervalt en importeert niets',async keep=>{
   const remote=github(),a=await keep(first(remote,titles)),b=await keep(second(remote));
   await addFilm(b.page,'Film van elders');await syncNow(b);
   await a.page.bringToFront();const use=await inputs[what](a);await returnAndSync(a,use);
   await until(a.page,['Film van elders']);assert.equal(await a.page.locator('#portable-commit, #csv-commit').count(),0);
   assert.equal(await a.page.evaluate(()=>globalThis.appContext.data.mediaTitles.some(t=>t.title==='Import')),false);
  });
  await probe(what+' verdwijnt bij vergrendelen en bij pagina verlaten',async keep=>{
   const a=await keep(first(github(),titles)),{page}=a,gone=()=>page.waitForFunction(()=>!document.querySelector('#portable-commit, #csv-commit')&&!globalThis.old.isConnected);
   const hold=()=>page.evaluate(()=>{globalThis.old=document.querySelector('#portable-commit, #csv-commit');});
   await inputs[what](a);await hold();await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await gone();
   await page.reload();await unlock(page);await visible(page);await inputs[what](a);await hold();await lock(page);await gone();
  });
 }
 // And the view, with what was typed, still goes when it must.
 for(const kind of ['vergrendelen','pagina verlaten','app-update','opslagfout'])
  await probe('scherm en tekst verdwijnen bij '+kind+' tijdens de synchronisatie',async keep=>{
   const remote=github(),a=await keep(first(remote,titles)),{page}=a;await addFilm(page,'Film vier');
   await draft(page).fill(half);await page.evaluate(()=>{globalThis.old=document.querySelector('#film-add');});
   if(kind==='opslagfout')await page.evaluate(()=>{ // once the upload is due, the browser refuses to store
    const put=IDBObjectStore.prototype.put,native=globalThis.fetch;let full=false;
    globalThis.fetch=async(...x)=>{const r=await native(...x);full=true;return r;};
    IDBObjectStore.prototype.put=function(...x){if(full)throw new DOMException('synthetic','QuotaExceededError');return put.apply(this,x);};});
   const {puts}=remote;remote.put='hold';await a.leave();await a.later();await a.back();
   if(kind==='opslagfout')await page.getByText(/Opslag/).first().waitFor();
   else{
    await wait(page,()=>remote.puts>puts,'upload');assert.equal(await page.evaluate(()=>old.isConnected),true,'the view waits during a sync');
    if(kind==='vergrendelen')await page.locator('[data-action=lock]').first().click();
    else if(kind==='pagina verlaten')await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    else{ // a real update: another worker takes over
     site.workerSuffix='//'+Math.random();
     await page.evaluate(()=>new Promise(resolve=>{navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true});
      void navigator.serviceWorker.getRegistration().then(async r=>{await r.update();const w=r.installing??r.waiting;const go=()=>{if(w.state==='installed')w.postMessage({type:'SKIP_WAITING'});};w.addEventListener('statechange',go);go();});}));
    }
   }
   await page.waitForTimeout(500);
   assert.deepEqual(await page.evaluate(()=>[old.isConnected,document.querySelectorAll('#film-add').length]),[false,0]);
  });
}finally{await site.close();}
console.log(passed+' geslaagd, '+failed+' mislukt');
if(failed)process.exitCode=1;
