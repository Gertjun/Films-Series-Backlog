import assert from 'node:assert/strict';
import {APP} from '../js/config.js';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname,join} from 'node:path';
import {legacyStorageConfig} from './legacy-storage-config.mjs';
import {byId,addedTo} from './browser-fixture.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const oldRoot=process.env.FILMS_OLD_ROOT,previousRoot=process.env.FILMS_PREVIOUS_ROOT,lastRoot=process.env.FILMS_LAST_ROOT,seriesOldRoot=process.env.FILMS_SERIES_OLD_ROOT,d16OldRoot=process.env.FILMS_D16_OLD_ROOT,catalogOldRoot=process.env.FILMS_CATALOG_OLD_ROOT;
const providerOldRoot=process.env.FILMS_PROVIDER_OLD_ROOT,serviceOldRoot=process.env.FILMS_SERVICE_OLD_ROOT;
assert.ok(serviceOldRoot,'Archive exact accepted 0.21.0 before service events.');
assert.ok(providerOldRoot,'Archive exact accepted 0.20.0 before Core 1.10.0.');
assert.ok(catalogOldRoot,'Archive exact previous D16 version.');
assert.ok(d16OldRoot,'Archive exact previous series version.');
assert.ok(seriesOldRoot,'Archive exact accepted phase 3 version.');
assert.ok(lastRoot,'Archive exact 0.15.0 before D15.');
assert.ok(previousRoot,'Archive exact previous film-library version too.');
assert.ok(oldRoot,'Use the archived exact old commit, not a modeled validator.');
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
let root=oldRoot;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith('/films/'))return res.writeHead(404).end();
 const path=url.pathname.slice(7)||'index.html',type=mime[extname(path)];
 if(!type||!/^[-a-zA-Z0-9._/]+$/.test(path)||path.split('/').includes('..'))return res.writeHead(404).end();
 try{const raw=await readFile(join(root,path)),bytes=root==='.'?legacyStorageConfig(path,raw):raw;res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(bytes);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
 const origin='http://127.0.0.1:'+server.address().port,url=origin+'/films/',password='Synthetic-upgrade-password-42';
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.setDefaultTimeout(30000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 async function locked(){
  await page.locator('#screen-lock').waitFor();
  await page.waitForFunction(async()=>{
   const v=await import('./js/core/vault.js');
   const locks=await navigator.locks.query();
   return !v.isUnlocked()&&!locks.held.some(l=>l.name==='pwa-core:films-series-backlog:unlocked-session');
  });
 }
 async function unlock(){
  await page.locator('#form-unlock [name=password]').fill(password);
  await page.locator('#form-unlock [type=submit]').click();
  try{await page.locator('#screen-app').waitFor();}
  catch(error){
   console.log('Synthetic upgrade unlock diagnostics:',await page.evaluate(async()=>{
    const v=await import('./js/core/vault.js'),config=await import('./js/config.js');
    return {version:config.APP.version,unlocked:v.isUnlocked(),lockError:document.querySelector('#lock-error')?.textContent,caches:await caches.keys(),sessionHeld:(await navigator.locks.query()).held.some(l=>l.name==='pwa-core:films-series-backlog:unlocked-session')};
   }),errors);
   throw error;
  }
 }
 await page.goto(url);await page.locator('#screen-setup').waitFor();
 assert.equal(await page.evaluate(async()=> (await import('./js/config.js')).APP.version),'0.2.0');
 await page.locator('#form-setup-new [name=password]').fill(password);
 await page.locator('#form-setup-new [name=confirm]').fill(password);
 await page.locator('#form-setup-new [type=submit]').click();
 await page.locator('#screen-app').waitFor();
 assert.equal(await page.evaluate(async()=> (await import('./js/core/vault.js')).getData().stage),'foundation');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.ok((await page.evaluate(()=>caches.keys())).includes('shell:/films/:0.2.0'));
 await page.evaluate(()=>caches.open('shell:/other/:fixture'));
 await page.locator('#btn-lock').click();await locked();
 root='.';
 await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update();});
 await page.locator('#update-banner').waitFor();
 await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#update-btn').click()]);
 await page.waitForLoadState('load');
 await page.waitForFunction(async version=> (await import('./js/config.js')).APP.version===version,APP.version);
 await locked();
 await unlock();
 const state=await page.evaluate(async()=>{const v=await import('./js/core/vault.js');const {applyCommand}=await import('./js/domain/mutations.js');let d=v.getData();if(d.stage!=='domain')throw Error('migration missing');d=applyCommand(d,{type:'initializeHistory'}).data;const added=applyCommand(d,{type:'addTitle',mediaType:'movie',title:'Upgrade fixture'});d=applyCommand(added.data,{type:'editTitle',titleId:added.entityId,runtimeMinutes:90}).data;const collection=applyCommand(d,{type:'addCollection',name:'Upgrade collection'});d=applyCommand(collection.data,{type:'archiveCollection',collectionId:collection.entityId}).data;const t=applyCommand(d,{type:'addTitle',mediaType:'series',title:'Upgrade series'}),s=applyCommand(t.data,{type:'addSeason',titleId:t.entityId,number:1,special:false});d=applyCommand(s.data,{type:'addEpisode',seasonId:s.entityId,number:1,releaseDay:'2020-01-01'}).data;d=applyCommand(d,{type:'setSeriesLifecycle',titleId:t.entityId,state:'ended'}).data;d=applyCommand(d,{type:'confirmSeriesCatalog',titleId:t.entityId,timeZone:'UTC',confirm:true}).data;d=applyCommand(d,{type:'correctEpisode',episodeId:d.episodes[0].id,runtimeMinutes:50}).data;await v.setData(d);await v.flush();return {events:d.events.map(e=>e.id).sort(),wrapping:v.getEnvelope().wrappedKey};});
 const keys=await page.evaluate(()=>caches.keys());
 assert.ok(keys.includes('shell:/films/:'+APP.version));assert.ok(keys.includes('shell:/other/:fixture'));assert.ok(!keys.includes('shell:/films/:0.2.0'));
 await page.locator('#btn-lock').click();await locked();
 await ctx.setOffline(true);await page.reload();await locked();await unlock();
 assert.deepEqual(await page.evaluate(async()=> (await import('./js/core/vault.js')).getData().events.map(e=>e.id).sort()),state.events);
 await page.locator('#btn-lock').click();await locked();await ctx.setOffline(false);
 const storage=await ctx.storageState();
 const vaultKey=await page.evaluate(async()=> (await import('./js/core/vault.js')).KEYS.vault);
 const currentRaw=await page.evaluate(k=>localStorage.getItem(k),vaultKey);
 assert.ok(currentRaw);assert.deepEqual(errors,[]);
 await ctx.close();
 // Actual older code, isolated browser context with the identical encrypted
 // current local storage. Do not rely on a modeled old validator.
 for(const [version,path] of [['0.2.0',oldRoot],['0.13.0',previousRoot],['0.15.0',lastRoot],['0.16.0',seriesOldRoot],['0.17.0',d16OldRoot],['0.18.0',catalogOldRoot]]){
 root=path;
 const legacy=await browser.newContext({storageState:storage,serviceWorkers:'block',acceptDownloads:true});
 await legacy.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const p=await legacy.newPage();p.setDefaultTimeout(30000);await p.goto(url);
 assert.equal(await p.evaluate(async()=> (await import('./js/config.js')).APP.version),version);
 await p.locator('#screen-lock').waitFor();await p.locator('#form-unlock [name=password]').fill(password);await p.locator('#form-unlock [type=submit]').click();
 await p.locator('#btn-invalid-payload-export').waitFor();
 assert.equal(await p.locator('#screen-app').isVisible(),false);
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),vaultKey),currentRaw);
 assert.equal(await p.evaluate(async()=> (await import('./js/core/vault.js')).isUnlocked()),false);
 await legacy.close();
 }
 console.log('PASS: exact old v0.2.0 browser, serviceworker user update, persisted migration, offline history, old browsers 0.2.0, 0.13.0, 0.15.0, 0.16.0, 0.17.0 and 0.18.0 fail-closed without rewriting ciphertext');
 // Positive D15 upgrade of an actual 0.15.0 encrypted collection snapshot.
 root=lastRoot;
 const last=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await last.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const q=await last.newPage();q.setDefaultTimeout(30000);await q.goto(url);
 assert.equal(await q.evaluate(async()=> (await import('./js/config.js')).APP.version),'0.15.0');
 await q.locator('#form-setup-new [name=password]').fill(password);await q.locator('#form-setup-new [name=confirm]').fill(password);await q.locator('#form-setup-new [type=submit]').click();await q.locator('#screen-app').waitFor();
 const prior=await q.evaluate(async()=>{const v=await import('./js/core/vault.js'),{applyFilmAction}=await import('./js/domain/films.js');const a=applyFilmAction(v.getData(),{type:'addMovie',title:'Prior film'});const b=applyFilmAction(a.data,{type:'addMovieToCollection',titleId:a.entityId,name:'Prior collection'});await v.setData(b.data);await v.flush();return {data:v.getData(),wrapped:v.getEnvelope().wrappedKey};});
 await q.locator('#btn-lock').click();await q.locator('#screen-lock').waitFor();
 await q.waitForFunction(async()=>!(await import('./js/core/vault.js')).isUnlocked()&&!(await navigator.locks.query()).held.some(l=>l.name==='pwa-core:films-series-backlog:unlocked-session'));
 root='.';await q.reload();await q.waitForFunction(async version=> (await import('./js/config.js')).APP.version===version,APP.version);
 await q.locator('#form-unlock [name=password]').fill(password);await q.locator('#form-unlock [type=submit]').click();await q.locator('#screen-app').waitFor();
 const actual=await q.evaluate(async()=>{const v=await import('./js/core/vault.js');return {data:v.getData(),wrapped:v.getEnvelope().wrappedKey};});assert.deepEqual(actual,{...prior,data:byId(prior.data)});
 await q.locator('.app-nav-btn[data-screen=library]').click();await q.locator('#collection-manager summary').click();await q.locator('[data-collection-id]').waitFor();q.once('dialog',d=>d.accept());await q.getByRole('button',{name:'Collectie archiveren'}).click();
 await q.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().collections[0].archived===true);
 const after=await q.evaluate(async()=> (await import('./js/core/vault.js')).getData());assert.equal(addedTo(prior.data.events,after.events).length,1);assert.deepEqual(after.collectionMembers,prior.data.collectionMembers);assert.equal(after.events.length,prior.data.events.length+1);
 await last.close();console.log('PASS: actual 0.15.0 collection snapshot upgrades without invented history; first archive appends one event');
 // Positive upgrade from the exact accepted 0.20.0 on Core 1.8.0.
 root=providerOldRoot;
 const priorCtx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await priorCtx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const z=await priorCtx.newPage();z.setDefaultTimeout(30000);await z.goto(url);
 assert.equal(await z.evaluate(async()=> (await import('./js/config.js')).APP.version),'0.20.0');
 await z.locator('#form-setup-new [name=password]').fill(password);await z.locator('#form-setup-new [name=confirm]').fill(password);await z.locator('#form-setup-new [type=submit]').click();await z.locator('#screen-app').waitFor();
 const oldState=await z.evaluate(async()=>{
  const v=await import('./js/core/vault.js'),{applyFilmAction}=await import('./js/domain/films.js');
  const a=applyFilmAction(v.getData(),{type:'addMovie',title:'Prior provider-free film'});
  const b=applyFilmAction(a.data,{type:'addMovieToCollection',titleId:a.entityId,name:'Prior collection'});
  await v.setData(b.data);await v.flush();
  await v.setDeviceSettings({...await v.getDeviceSettings(),autoLockMinutes:10,fixturePreference:'prior-device-setting'});
  return {data:v.getData(),wrapped:v.getEnvelope().wrappedKey,settings:await v.getDeviceSettings()};
 });
 await z.locator('#btn-lock').click();await z.locator('#screen-lock').waitFor();
 await z.waitForFunction(async()=>!(await import('./js/core/vault.js')).isUnlocked()&&!(await navigator.locks.query()).held.some(l=>l.name==='pwa-core:films-series-backlog:unlocked-session'));
 root='.';await z.reload();await z.waitForFunction(async version=> (await import('./js/config.js')).APP.version===version,APP.version);
 await z.locator('#form-unlock [name=password]').fill(password);await z.locator('#form-unlock [type=submit]').click();await z.locator('#screen-app').waitFor();
 const upgraded=await z.evaluate(async()=>{const v=await import('./js/core/vault.js');return {data:v.getData(),wrapped:v.getEnvelope().wrappedKey,settings:await v.getDeviceSettings()};});
 assert.deepEqual(upgraded,{...oldState,data:byId(oldState.data)});
 await priorCtx.close();console.log('PASS: actual 0.20.0 Core 1.8.0 encrypted upgrade preserves all data, history, wrapping and device settings');
 // Actual accepted 0.21.0 can upgrade legacy services; the old reader cannot
 // open new service-state events. Never rewrite a ciphertext it cannot read.
 root=serviceOldRoot;
 const serviceCtx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await serviceCtx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const sp=await serviceCtx.newPage();sp.setDefaultTimeout(30000);await sp.goto(url);
 assert.equal(await sp.evaluate(async()=> (await import('./js/config.js')).APP.version),'0.21.0');
 await sp.locator('#form-setup-new [name=password]').fill(password);await sp.locator('#form-setup-new [name=confirm]').fill(password);await sp.locator('#form-setup-new [type=submit]').click();await sp.locator('#screen-app').waitFor();
 const legacyService=await sp.evaluate(async()=>{
  const v=await import('./js/core/vault.js'),{applyCommand}=await import('./js/domain/mutations.js');
  const a=applyCommand(v.getData(),{type:'initializeHistory'}),b=applyCommand(a.data,{type:'addService',name:'Legacy service fixture',region:'NL',subscription:true});
  await v.setData(b.data);await v.flush();return {data:v.getData(),wrapped:v.getEnvelope().wrappedKey,id:b.entityId};
 });
 await sp.locator('#btn-lock').click();await sp.locator('#screen-lock').waitFor();
 await sp.waitForFunction(async()=>!(await import('./js/core/vault.js')).isUnlocked()&&!(await navigator.locks.query()).held.some(l=>l.name==='pwa-core:films-series-backlog:unlocked-session'));
 root='.';await sp.reload();await sp.waitForFunction(async version=> (await import('./js/config.js')).APP.version===version,APP.version);
 await sp.locator('#form-unlock [name=password]').fill(password);await sp.locator('#form-unlock [type=submit]').click();await sp.locator('#screen-app').waitFor();
 assert.deepEqual(await sp.evaluate(async()=>{const v=await import('./js/core/vault.js');return {data:v.getData(),wrapped:v.getEnvelope().wrappedKey};}),{data:byId(legacyService.data),wrapped:legacyService.wrapped});
 await sp.locator('.app-nav-btn[data-screen=library]').click();await sp.locator('#service-manager summary').click();sp.once('dialog',d=>d.accept());await sp.getByRole('button',{name:'Kijkdienst archiveren'}).click();
 await sp.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().streamingServices[0].archived===true);
 const newState=await sp.evaluate(async()=> (await import('./js/core/vault.js')).getData());
 assert.deepEqual(addedTo(legacyService.data.events,newState.events).map(e=>e.kind).sort(),['serviceObserved','serviceStateChanged']);
 await sp.locator('#btn-lock').click();await sp.locator('#screen-lock').waitFor();await sp.waitForFunction(async()=>!(await import('./js/core/vault.js')).isUnlocked());
 const newerStorage=await serviceCtx.storageState(),newVaultKey=await sp.evaluate(async()=> (await import('./js/core/vault.js')).KEYS.vault),newRaw=await sp.evaluate(k=>localStorage.getItem(k),newVaultKey);
 await serviceCtx.close();root=serviceOldRoot;
 const oldServiceCtx=await browser.newContext({storageState:newerStorage,serviceWorkers:'block',acceptDownloads:true});await oldServiceCtx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const oldServicePage=await oldServiceCtx.newPage();oldServicePage.setDefaultTimeout(30000);await oldServicePage.goto(url);
 assert.equal(await oldServicePage.evaluate(async()=> (await import('./js/config.js')).APP.version),'0.21.0');
 await oldServicePage.locator('#screen-lock').waitFor();await oldServicePage.locator('#form-unlock [name=password]').fill(password);await oldServicePage.locator('#form-unlock [type=submit]').click();await oldServicePage.locator('#btn-invalid-payload-export').waitFor();
 assert.equal(await oldServicePage.locator('#screen-app').isVisible(),false);assert.equal(await oldServicePage.evaluate(k=>localStorage.getItem(k),newVaultKey),newRaw);assert.equal(await oldServicePage.evaluate(async()=> (await import('./js/core/vault.js')).isUnlocked()),false);
 await oldServiceCtx.close();console.log('PASS: actual 0.21.0 legacy service upgrade and old reader fail-closed without rewriting ciphertext');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
