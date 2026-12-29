// Shared synthetic browser fixture for the IndexedDB shell. No real GitHub.
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname,join} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
// The vault keeps its lists in the order of merge(), by id. For comparing with
// data from an earlier version, which had the order of adding.
export const byId=d=>Object.fromEntries(Object.entries(d).map(([k,v])=>[k,Array.isArray(v)?[...v].sort((a,b)=>a.id<b.id?-1:1):v]));
// What was added, and proof that every earlier record is still there unchanged.
export function addedTo(before,after){
 const old=new Map(before.map(r=>[r.id,JSON.stringify(r)])),kept=after.filter(r=>old.has(r.id));
 if(kept.length!==before.length||kept.some(r=>JSON.stringify(r)!==old.get(r.id)))throw Error('An earlier record changed or is gone.');
 return after.filter(r=>!old.has(r.id));
}
export const password='Synthetic-films-password-42';
export async function fixture(){
 // FILMS_CORE_ROOT: run with the Core files of another checkout, for example a
 // Core candidate that is not released yet. The pin itself does not change.
 const coreRoot=process.env.FILMS_CORE_ROOT,site={root:'.',workerSuffix:'',transform:null};
 const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/blank/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>blank</title>');
  const path=url.pathname.startsWith('/films/')?url.pathname.slice(7)||'index.html':'',type=mime[extname(path)];
  if(!type||!/^[-a-zA-Z0-9._/]+$/.test(path)||path.split('/').includes('..'))return res.writeHead(404).end();
  try{
   let body=await readFile(join(coreRoot&&/^(js\/core\/|css\/base\.css$)/.test(path)?coreRoot:site.root,path));
   // A test may change one served file, for example to simulate failures.
   if(site.transform)body=Buffer.from(site.transform(path,body)??body);
   if(path==='sw.js')body=Buffer.concat([body,Buffer.from(site.workerSuffix)]);
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(body);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
 site.origin='http://127.0.0.1:'+server.address().port;site.url=site.origin+'/films/';site.browser=browser;
 site.close=async()=>{await browser.close();await new Promise(r=>server.close(r));};
 return site;
}
export const form=(page,action)=>page.locator('form[data-action='+action+']');
// Observe the real app context by wrapping render in the page; the shipped
// runtime has no test hook. Run after every load, before unlocking.
export const observe=page=>page.evaluate(async()=>{
 const {app}=await import('./js/app.js');if(globalThis.observed)return;globalThis.observed=true;
 // Read as the screens do; the archived versions have no quiet read.
 const quiet=await import('./js/data/quiet-read.js').catch(()=>null);
 const render=app.render;app.render=(root,ctx)=>{globalThis.appContext=quiet?Object.create(ctx,{data:quiet.quietData(ctx)}):ctx;return render(root,ctx);};
});
export const data=page=>page.evaluate(()=>globalThis.appContext.data);
export async function unlock(page,secret=password){
 await form(page,'open').waitFor();await observe(page);
 await form(page,'open').locator('[name=password]').fill(secret);await form(page,'open').locator('[type=submit]').click();
 await page.locator('#app-root').waitFor();
}
export async function create(page){
 const f=form(page,'create');await f.waitFor();await f.locator('[name=password]').fill(password);await f.locator('[name=confirm]').fill(password);
 await f.locator('[type=submit]').click();await unlock(page);
}
export const go=(page,screen)=>page.locator('.app-nav-btn[data-screen='+screen+']').click();
// The add and filter forms sit behind a button and stay open once opened. The
// archived versions show them at once and have no such button.
export async function openPanel(page,id){const button=page.locator('[data-toggle='+id+']');if(await button.count()&&!await page.locator('#'+id).isVisible())await button.click();}
// On a narrow screen an open title takes the place of the list.
export async function closeDetail(page){const back=page.getByRole('button',{name:'Detail sluiten',exact:true});if(await back.isVisible())await back.click();}
// Opens every line of the page of one title, also those behind "Meer".
export async function openDetail(page){
 await page.locator('#film-detail .film-detail').waitFor();
 const more=page.locator('[data-toggle=detail-more]');if(!await more.count())return;
 if(!await page.locator('#detail-more').isVisible())await more.click();
 await page.locator('#film-detail').evaluate(e=>{for(const row of e.querySelectorAll('[data-row]'))row.open=true;});
}
export async function openTools(page){const tools=page.locator('#data-tools');if(await tools.count()&&!await tools.evaluate(e=>e.open))await tools.locator('> summary').click();}
export async function lock(page){await page.locator('#btn-lock').click();await page.getByText('Kluis vergrendeld.',{exact:true}).waitFor();}
export const status=page=>page.locator('[data-action=inspect]').first().click();
export async function addFilm(page,title){
 await go(page,'library');await closeDetail(page);await openPanel(page,'film-add-panel');await page.locator('#film-add [name=title]').fill(title);await page.locator('#film-add [type=submit]').click();
 await page.locator('#film-list .film-row').filter({hasText:title}).waitFor();
}
// Reading is refused while a write is being confirmed; wait for the result.
export const until=(page,titles)=>page.waitForFunction(titles=>{
 try{const now=globalThis.appContext.data.mediaTitles.map(t=>t.title);return titles.every(t=>now.includes(t));}catch{return false;}
},titles);
