import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith('/films/')) return res.writeHead(404).end();
  const path=url.pathname.slice('/films/'.length)||'index.html';
  const type=mime[extname(path)];
  if(!type || !/^[a-zA-Z0-9._/-]+$/.test(path) || path.split('/').includes('..')) return res.writeHead(404).end();
  try {const bytes=await readFile(path);res.writeHead(200,{'Content-Type':type}).end(bytes);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try {
  const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  browser=await chromium.launch(executablePath?{executablePath}:{channel:'chrome'});
  const origin='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext({viewport:{width:320,height:640}});
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const page=await context.newPage(); const errors=[];
  page.on('console',m=>{if(m.type()==='error')console.log('Browser console:',m.text());});
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);
  await page.goto(origin+'/films/');
  await page.locator('#screen-setup').waitFor();
  const password='Synthetic-films-password-42';
  const setupStart=performance.now();
  const setup=page.locator('#form-setup-new');
  await setup.locator('[name=password]').fill(password);
  await setup.locator('[name=confirm]').fill(password);
  await setup.locator('[type=submit]').click();
  await page.locator('#screen-app').waitFor();
  await page.getByText('Nog geen kijkgegevens',{exact:true}).waitFor();
  console.log('Synthetische lege kluis setup + render (ms):',Math.round(performance.now()-setupStart));
  for(const [id,title] of [['library','Nog geen titels'],['history','Nog geen kijkgeschiedenis'],['analysis','Nog geen analysegegevens']]){
    await page.locator('.app-nav-btn[data-screen='+id+']').click();
    await page.getByText(title,{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  }
  await page.locator('.app-nav-btn[data-screen=settings]').click();
  await page.locator('#dlg-settings').waitFor();
  await page.locator('.app-nav-btn[data-screen=overview]').click();
  await page.getByRole('combobox',{name:'Thema'}).selectOption('black');
  assert.equal(await page.locator('html').getAttribute('data-pwa-theme'),'black');
  await page.evaluate(async()=>{ const v=await import('./js/core/vault.js'); if(v.getData().appId!=='films-series-backlog'||v.getData().stage!=='domain'||!Array.isArray(v.getData().events)) throw Error('app identity'); try{await v.setData({schema:1,items:[]});}catch{return;}throw Error('foreign payload accepted');});
  const backup=await page.evaluate(async()=>{const v=await import('./js/core/vault.js');const {applyCommand}=await import('./js/domain/mutations.js');const {createVault}=await import('./js/core/vault-factory.js');const {APP}=await import('./js/config.js');let d=applyCommand(v.getData(),{type:'initializeHistory'}).data;const source=createVault({storagePrefix:'films-restore-browser-fixture',kdfIterations:100000,validatePayload:APP.validatePayload,reconcilePayload:APP.reconcilePayload,restoreMode:APP.restoreMode});try{await source.create('Synthetic-backup-password-42',d);const envelope=JSON.stringify(source.getEnvelope());d=applyCommand(d,{type:'addTitle',mediaType:'movie',title:'Synthetic title'}).data;await v.setData(d);return {envelope,wrapped:JSON.stringify(v.getEnvelope().wrappedKey)};}finally{await source.reset();await source.dispose();}});
  let confirmText='';page.on('dialog',d=>{confirmText=d.message();return d.accept();});
  await page.locator('#form-restore [name=file]').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(backup.envelope)});
  await page.locator('#form-restore [name=password]').evaluate(el=>{el.value='Synthetic-backup-password-42';});
  await page.locator('#form-restore').evaluate(el=>el.requestSubmit());
  await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('Back-up samengevoegd'));
  assert.match(confirmText,/samenvoegen.*wachtwoord.*passkey/i);
  assert.equal(await page.evaluate(async()=>JSON.stringify((await import('./js/core/vault.js')).getEnvelope().wrappedKey)),backup.wrapped);
  assert.equal(await page.evaluate(async()=> (await import('./js/core/vault.js')).getData().mediaTitles.length),1);
  console.log('PASS: actual app D12 restore from independent key via shell');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const names=await page.evaluate(()=>caches.keys());
  assert.ok(names.includes('shell:/films/:0.12.0'));
  await page.locator('#btn-lock').click();
  await page.locator('#screen-lock').waitFor();
  await context.setOffline(true);
  await page.reload();
  const unlockStart=performance.now();
  await page.locator('#form-unlock [name=password]').fill(password);
  await page.locator('#form-unlock [type=submit]').click();
  await page.getByText('Nog geen kijkgegevens',{exact:true}).waitFor();
  console.log('Synthetische lege kluis offline unlock + render (ms):',Math.round(performance.now()-unlockStart));
  assert.equal(await page.locator('html').getAttribute('data-pwa-theme'),'black');
  await page.setViewportSize({width:1280,height:800});
  await page.locator('.app-nav-btn[data-screen=library]').click();
  await page.getByRole('heading',{name:'Bibliotheek',exact:true}).waitFor();
  await page.locator('#film-add [name=title]').fill('Offline film');
  await page.locator('#film-add [type=submit]').click();
  try{
   await page.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().mediaTitles.some(t=>t.title==='Offline film'),{},{timeout:5000});
   await page.locator('#film-list .film-row').filter({hasText:'Offline film'}).click();
  }catch(error){
   console.log('Film add diagnostics:',await page.evaluate(async()=>{const v=await import('./js/core/vault.js');return {titles:v.getData().mediaTitles.map(t=>t.title),pending:v.getStorageStatus().pending,toast:document.querySelector('#toast').textContent,formError:document.querySelector('#film-add [role=alert]')?.textContent,list:document.querySelector('#film-list')?.textContent,filter:Object.fromEntries(new FormData(document.querySelector('#film-filters')))};}));
   throw error;
  }
  await page.locator('#film-edit [name=title]').fill('Offline film gewijzigd');
  await page.locator('#film-edit [name=notes]').fill('Synthetische notitie');
  await page.locator('#film-edit [name=favorite]').check();
  await page.locator('#film-edit [type=submit]').click();
  await page.getByRole('heading',{name:'Offline film gewijzigd',exact:true}).waitFor();
  await page.locator('#film-priority [name=priority]').selectOption('4');
  await page.locator('#film-priority [type=submit]').click();
  await page.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().mediaTitles.some(t=>t.title==='Offline film gewijzigd'&&t.priority===4));
  await page.locator('#film-rating [name=score]').selectOption('0');
  await page.locator('#film-rating [type=submit]').click();
  await page.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().ratings.some(r=>r.score===0));
  for(let i=1;i<=2;i++){
   await page.locator('#film-watch [name=minutes]').fill('85');
   await page.locator('#film-watch [type=submit]').click();
   await page.waitForFunction(async count=>{const d=(await import('./js/core/vault.js')).getData();return d.watchRecords.filter(r=>r.titleId===d.mediaTitles.find(t=>t.title==='Offline film gewijzigd').id).length===count;},i);
  }
  await page.locator('#film-filters [name=favorite]').check();
  await page.locator('#film-filters [name=query]').fill('offline');
  assert.equal(await page.locator('#film-list .film-row').count(),1);
  await page.getByRole('button',{name:'Film verwijderen',exact:true}).click();
  await page.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().mediaTitles.some(t=>t.title==='Offline film gewijzigd'&&t.removedAt!==null));
  await page.locator('#film-filters [name=removed]').check();
  await page.locator('#film-list .film-row').filter({hasText:'Offline film gewijzigd'}).click();
  await page.getByRole('button',{name:'Film herstellen',exact:true}).click();
  await page.waitForFunction(async()=> (await import('./js/core/vault.js')).getData().mediaTitles.some(t=>t.title==='Offline film gewijzigd'&&t.removedAt===null));
  await page.locator('#btn-lock').click();await page.locator('#screen-lock').waitFor();
  await page.reload();await page.locator('#form-unlock [name=password]').fill(password);await page.locator('#form-unlock [type=submit]').click();await page.locator('#screen-app').waitFor();
  const uiState=await page.evaluate(async()=>{const d=(await import('./js/core/vault.js')).getData(),t=d.mediaTitles.find(t=>t.title==='Offline film gewijzigd');return {favorite:t.favorite,notes:t.notes,priority:t.priority,status:t.status,watches:d.watchRecords.filter(r=>r.titleId===t.id).length,rating:d.ratings.find(r=>r.titleId===t.id).score};});
  assert.deepEqual(uiState,{favorite:true,notes:'Synthetische notitie',priority:4,status:'watched',watches:2,rating:0});
  console.log('PASS: offline manual movie CRUD, favorite, priority, zero rating, rewatch, filters, remove/restore and encrypted reopen');
  assert.deepEqual(errors,[]);
  console.log('PASS: foundation setup, identity, navigation, theme, lock and offline reopen');
} finally {await browser?.close();await new Promise(r=>server.close(r));}
