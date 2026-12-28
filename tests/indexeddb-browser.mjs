// The shipped configuration: Core 1.12.2 with the vault in IndexedDB.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {APP} from '../js/config.js';
import {fixture,byId,form,data,until,unlock,create,go,lock,status,addFilm,password,openTools} from './browser-fixture.mjs';
const oldRoot=process.env.FILMS_LOCALSTORAGE_ROOT;
assert.ok(oldRoot,'Archive the exact last localStorage version (0.40.0).');
assert.equal(APP.vaultStorageBackend,'indexedDB');
const site=await fixture();
const titles=async page=>(await data(page)).mediaTitles.map(t=>t.title).sort();
const marker=page=>page.evaluate(k=>localStorage.getItem(k),APP.storagePrefix+':vault');
async function session(){
 const context=await site.browser.newContext({viewport:{width:390,height:844},acceptDownloads:true}),outside=[],errors=[];
 // Synthetic GitHub at the browser boundary.
 const remote={content:null,serial:1,tokens:new Set()};
 await context.route(url=>!url.href.startsWith(site.origin+'/'),async route=>{
  const request=route.request(),url=new URL(request.url());outside.push(url.href);
  if(url.origin!=='https://api.github.com')return route.abort();
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
  remote.tokens.add(request.headers().authorization);
  const reply=(code,json)=>route.fulfill({status:code,headers,contentType:'application/json',body:JSON.stringify(json)});
  if(request.method()==='PUT'){remote.content=JSON.parse(request.postData()).content;return reply(200,{content:{sha:'s'+(++remote.serial)}});}
  if(url.pathname==='/repos/fixture/data')return reply(200,{private:true,default_branch:'main'});
  return remote.content===null?reply(404,{}):reply(200,{sha:'s'+remote.serial,encoding:'base64',content:remote.content});
 });
 const page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 return {context,page,remote,outside,errors};
}
try{
 {
  const {context,page,remote,outside,errors}=await session();
  await page.goto(site.url);await create(page);
  assert.ok(!('ct' in JSON.parse(await marker(page)))&&JSON.parse(await marker(page)).backend,'localStorage holds only the reference');
  await addFilm(page,'Synthetische film');
  // Correct and reopen offline from the service worker cache.
  assert.ok((await page.evaluate(()=>caches.keys())).includes('shell:/films/:'+APP.version));
  await context.setOffline(true);await page.reload();await unlock(page);await until(page,['Synthetische film']);assert.deepEqual(await titles(page),['Synthetische film']);
  await addFilm(page,'Offline film');await lock(page);await page.reload();await unlock(page);
  assert.deepEqual(await titles(page),['Offline film','Synthetische film']);await context.setOffline(false);
  assert.deepEqual(outside,[]);
  console.log('PASS: nieuwe kluis in IndexedDB, offline wijzigen, vergrendelen en koud heropenen');
  // Personal JSON export and import in the app's own screen.
  await go(page,'overview');await openTools(page);const portable=page.locator('#portable-data');
  const [download]=await Promise.all([page.waitForEvent('download'),portable.getByRole('button',{name:'Persoonlijke JSON exporteren'}).click()]);
  const exported=await readFile(await download.path());assert.equal(JSON.parse(exported).payload.mediaTitles.length,2);
  const imported=await page.evaluate(async()=>{const {applyCommand}=await import('./js/domain/mutations.js'),{encodePortable}=await import('./js/data/portability.js');
   const next=structuredClone(globalThis.appContext.data);delete next.__pwaSync;return encodePortable(applyCommand(next,{type:'addTitle',mediaType:'movie',title:'JSON film'}).data);});
  await portable.locator('#portable-file').setInputFiles({name:'p.json',mimeType:'application/json',buffer:Buffer.from(imported)});
  await portable.locator('#portable-commit').click();await until(page,['JSON film']);
  const csv=page.locator('#csv-data');await csv.locator('#csv-file').setInputFiles({name:'c.csv',mimeType:'text/csv',buffer:Buffer.from('Naam;Soort\nCSV film;film')});
  await csv.getByRole('button',{name:'Maak CSV-importvoorbeeld'}).click();await csv.locator('#csv-commit').click();
  await until(page,['CSV film']);
  console.log('PASS: JSON- en CSV-import met bevestiging');
  // Core backup, merged back after a local change; nothing disappears.
  const settings=async(id)=>{await go(page,'settings');await page.locator('[data-action=settings-page-'+id+']').click();};
  await settings('backup');
  const [saved]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action=save-backup]').click()]);
  const backup=await readFile(await saved.path());assert.doesNotMatch(backup.toString(),/Synthetische film/);
  await page.locator('[data-action=reveal]').click();await addFilm(page,'Na back-up');
  await settings('backup');await page.locator('[data-action=backup-restore]').click();
  const merge=form(page,'merge-backup');await merge.locator('[name=restoreFile]').setInputFiles({name:'b.json',mimeType:'application/json',buffer:backup});
  await merge.locator('[name=restorePassword]').fill(password);await merge.locator('[name=confirmMerge]').check();await merge.locator('[type=submit]').click();
  await page.getByText(/Back-up lokaal samengevoegd/).waitFor();await page.locator('[data-action=reveal]').click();
  const all=['CSV film','JSON film','Na back-up','Offline film','Synthetische film'];await until(page,all);
  assert.deepEqual(await titles(page),all);
  console.log('PASS: versleutelde back-up bewaren en samenvoegen');
  // Device settings of the app stay here: not synced, not restored elsewhere (P2).
  const appSettings=p=>p.evaluate(()=>globalThis.appContext.getAppDeviceSettings());
  await page.evaluate(()=>globalThis.appContext.updateAppDeviceSettings(s=>({...s,tmdb:{enabled:true,token:'synthetic-not-synced.token-payload.token-signature',locale:'nl-NL',region:'NL'}})));
  // Sync through the shell, then a second, empty device from GitHub.
  await settings('sync');await page.locator('[data-action=settings-sync-connection]').click();const link=form(page,'connection-settings');
  assert.equal(await link.locator('[name=path]').inputValue(),APP.defaultDataPath);
  for(const [k,v] of Object.entries({owner:'fixture',repo:'data',token:'synthetic-token-only'}))await link.locator('[name='+k+']').fill(v);
  await link.locator('[type=submit]').click();await page.getByText(/Verbinding opgeslagen/).waitFor();
  await page.locator('[data-action=sync-now]').click();await page.getByText(/Synchronisatie bevestigd/).waitFor();assert.ok(remote.content);
  assert.doesNotMatch(Buffer.from(remote.content,'base64').toString(),/Synthetische film|synthetic-token/);
  const other=await session();other.remote.content=remote.content;await other.page.goto(site.url);
  await other.page.locator('details[data-fold=restoreRemote] summary').click();const get=form(other.page,'restoreRemote');
  for(const [k,v] of Object.entries({owner:'fixture',repo:'data',token:'synthetic-token-only',password}))await get.locator('[name='+k+']').fill(v);
  await get.locator('[type=submit]').click();await other.page.getByText(/Je kluis is teruggezet/).waitFor();await unlock(other.page);
  await until(other.page,all);assert.deepEqual(await titles(other.page),all);
  assert.equal((await appSettings(page)).tmdb.token,'synthetic-not-synced.token-payload.token-signature');assert.equal((await appSettings(other.page))?.tmdb,undefined);
  assert.deepEqual(other.errors,[]);await other.context.close();
  // With TMDB on, the covers in view ask for their title; nothing else leaves.
  assert.ok(outside.every(u=>u.startsWith('https://api.github.com/repos/fixture/data')||u.startsWith('https://api.themoviedb.org/3/search/')));assert.deepEqual(errors,[]);
  console.log('PASS: synchroniseren en terughalen op een tweede apparaat (nagebootst GitHub)');
  await context.close();
 }
 {
  // Exact last localStorage version, updated through the real service worker.
  const {context,page,errors}=await session();site.root=oldRoot;await page.goto(site.url);
  const setup=page.locator('#form-setup-new');await setup.waitFor();await setup.locator('[name=password]').fill(password);await setup.locator('[name=confirm]').fill(password);await setup.locator('[type=submit]').click();
  await addFilm(page,'Oude film');
  const old=await page.evaluate(async()=>{const v=await import('./js/core/vault.js');await v.setDeviceSettings({...await v.getDeviceSettings(),autoLockMinutes:10});await v.flush();return v.getData();});
  await page.locator('#btn-lock').click();await page.locator('#screen-lock').waitFor();
  const before=await marker(page);assert.ok(before);
  site.root='.';await page.evaluate(async()=>(await navigator.serviceWorker.getRegistration()).update());
  await page.locator('#update-banner').waitFor();await Promise.all([page.waitForEvent('framenavigated'),page.locator('#update-btn').click()]);
  const move=form(page,'migrate');await move.waitFor();assert.equal(await marker(page),before,'nothing moves without a choice');
  await move.locator('[name=password]').fill('Wrong password entirely');await move.locator('[type=submit]').click();await page.getByText('Het wachtwoord is onjuist.').waitFor();
  assert.equal(await marker(page),before);await status(page);await move.locator('[name=password]').fill(password);await move.locator('[type=submit]').click();
  await unlock(page);const now=await data(page);
  for(const key of Object.keys(old))if(key!=='__pwaSync')assert.deepEqual(now[key],byId(old)[key],key);
  assert.equal(await page.evaluate(async()=>(await globalThis.appContext.getDeviceSettings()).autoLockMinutes),10);
  await addFilm(page,'Nieuwe film');await lock(page);await page.reload();await unlock(page);assert.deepEqual(await titles(page),['Nieuwe film','Oude film']);
  assert.deepEqual(errors,[]);await context.close();
  console.log('PASS: overzetten vanaf 0.40.0 via de updatemelding; fout wachtwoord wijzigt niets; gegevens en instellingen gelijk');
 }
}finally{await site.close();}
