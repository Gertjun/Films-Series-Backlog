// A file dialog or another window takes the focus. Playwright normally hides
// that, so focus emulation is off and another tab is really brought to front.
// Both probes pass on the localStorage shell of 0.40.0.
import assert from 'node:assert/strict';
import {fixture,create,go,until,openPanel,openTools} from './browser-fixture.mjs';
const site=await fixture();let failed=0;
async function open(){
 const context=await site.browser.newContext({viewport:{width:1280,height:800}});
 const other=await context.newPage();await other.goto(site.origin+'/blank/');
 const page=await context.newPage();page.setDefaultTimeout(8000);page.on('dialog',d=>d.accept());
 await (await context.newCDPSession(page)).send('Emulation.setFocusEmulationEnabled',{enabled:false});
 await page.bringToFront();await page.goto(site.url);await create(page);
 return {context,page,
  async leave(){await other.bringToFront();await page.waitForFunction(()=>!document.hasFocus());await page.waitForTimeout(100);},
  async back(){await page.bringToFront();await page.waitForFunction(()=>document.hasFocus());await page.waitForTimeout(400);}};
}
async function probe(name,run){
 const p=await open();
 try{await run(p);console.log('PASS: '+name);}catch(e){failed++;console.log('FAIL: '+name+' | '+String(e.message).split('\n')[0]);}
 finally{await p.context.close();}
}
try{
 await probe('scherm en ongeslagen invoer blijven staan na een ander venster',async p=>{
  await go(p.page,'library');await openPanel(p.page,'film-add-panel');await p.page.locator('#film-add [name=title]').fill('Half getypt');
  await p.leave();assert.equal(await p.page.locator('#privacy-cover').isVisible(),true);await p.back();
  assert.equal(await p.page.locator('#film-add [name=title]').inputValue({timeout:1500}),'Half getypt');
 });
 for(const [name,input,content,ready] of [
  ['JSON-import via een bestandsvenster','#portable-file',async page=>page.evaluate(async()=>{const {encodePortable}=await import('./js/data/portability.js'),{applyCommand}=await import('./js/domain/mutations.js');
   const d=structuredClone(globalThis.appContext.data);delete d.__pwaSync;return encodePortable(applyCommand(applyCommand(d,{type:'initializeHistory'}).data,{type:'addTitle',mediaType:'movie',title:'Import'}).data);}),'#portable-commit'],
  ['CSV-import via een bestandsvenster','#csv-file',async()=>'Naam;Soort\nImport;film','#csv-map-title']])
  await probe(name,async p=>{
   await openTools(p.page);const text=await content(p.page),[dialog]=await Promise.all([p.page.waitForEvent('filechooser'),p.page.locator(input).click()]);
   await p.leave();await dialog.setFiles({name:'x',mimeType:'text/plain',buffer:Buffer.from(text)});await p.back();
   await p.page.locator(ready).waitFor({timeout:4000});
  });
 // Already open before the switch, looked away from twice, and then imported.
 await probe('open JSON-voorbeeld blijft na een ander venster en importeert',async ({page,leave,back})=>{
  await openTools(page);
  const text=await page.evaluate(async()=>{const {encodePortable}=await import('./js/data/portability.js'),{applyCommand}=await import('./js/domain/mutations.js');
   const d=structuredClone(globalThis.appContext.data);delete d.__pwaSync;return encodePortable(applyCommand(applyCommand(d,{type:'initializeHistory'}).data,{type:'addTitle',mediaType:'movie',title:'Import'}).data);});
  await page.locator('#portable-file').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from(text)});await page.locator('#portable-commit').waitFor();
  for(let i=0;i<2;i++){await leave();await back();}
  await page.locator('#portable-commit').click({timeout:1500});await until(page,['Import']);
 });
 await probe('ingevulde CSV-kolommen blijven na een ander venster en importeren',async ({page,leave,back})=>{
  await openTools(page);
  await page.locator('#csv-file').setInputFiles({name:'x.csv',mimeType:'text/csv',buffer:Buffer.from('X;Y\nImport;film')});await page.locator('#csv-map-title').selectOption('0');
  await leave();await back();assert.equal(await page.locator('#csv-map-title').inputValue({timeout:1500}),'0');
  await page.locator('#csv-map-type').selectOption('1');await page.getByRole('button',{name:'Maak CSV-importvoorbeeld'}).click();
  await leave();await back();await page.locator('#csv-commit').click({timeout:1500});await until(page,['Import']);
 });
}finally{await site.close();}
if(failed)process.exitCode=1;
