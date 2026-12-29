// The covers and the screens Start, Films and Series in the IndexedDB shell.
import assert from 'node:assert/strict';
import {fixture,create,go,lock,unlock,addFilm,closeDetail,openDetail,openPanel} from './browser-fixture.mjs';
const site=await fixture();let failed=0;
const width=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
async function open(viewport={width:390,height:844}){
 const context=await site.browser.newContext({viewport,timezoneId:'Europe/Amsterdam'}),outside=[],errors=[];
 await context.route('**/*',r=>r.request().url().startsWith(site.origin)?r.continue():(outside.push(r.request().url()),r.abort()));
 const page=await context.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(site.url);await create(page);
 return {page,async close(){assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await context.close();}};
}
// Synthetic titles only, written through the domain actions of the app.
const seed=page=>page.evaluate(async()=>{
 const {applyFilmAction:F}=await import('./js/domain/films.js'),{applySeriesAction:S}=await import('./js/domain/series.js'),out={};
 await globalThis.appContext.update(start=>{
  let d=start;const run=(f,a)=>{const x=f(d,a);d=x.data;return x.entityId;};
  const film=(title,status,score)=>{const titleId=run(F,{type:'addMovie',title});if(status)run(F,{type:'setMovieStatus',titleId,status});if(score!==undefined)run(F,{type:'setMovieRating',titleId,score});return titleId;};
  film('Zoutgrens');film('Ruis','inProgress');film('Dubbelspel','watched',0);film('Het orkest','stopped');film('Zeven winters','paused');
  const serie=(title,count)=>{const titleId=run(S,{type:'addSeries',title});if(!count)return titleId;
   const seasonId=run(S,{type:'addSeriesSeason',titleId,number:1,special:false});
   for(let number=1;number<=count;number++)run(S,{type:'addSeriesEpisode',titleId,seasonId,number,label:null,releaseDay:'2020-01-0'+number,runtimeMinutes:45});return titleId;};
  out.series=serie('Havenstad Negen',3);serie('Moerasland');return d;
 });
 return out;
});
const names=page=>page.locator('.film-list .film-row strong').allTextContents();
const watches=page=>page.evaluate(()=>globalThis.appContext.data.watchRecords.map(w=>[w.effectiveAt,w.datePrecision,w.durationMinutes,w.durationSource,w.voided]));
const settled=(page,count,voided)=>page.waitForFunction(([count,voided])=>{try{const w=globalThis.appContext.data.watchRecords;return w.length===count&&w.filter(x=>x.voided).length===voided;}catch{return false;}},[count,voided]);
const status=(page,id)=>page.evaluate(id=>globalThis.appContext.data.mediaTitles.find(t=>t.id===id).status,id);
const rested=page=>page.waitForFunction(()=>!document.querySelector('[data-ticks-rest]'));
const probes={
 async 'Films: lijst, bekeken, zoeken door alles en onbekende beoordeling'(){
  const {page,close}=await open();await seed(page);await go(page,'library');
  assert.deepEqual(await names(page),['Ruis','Zeven winters','Zoutgrens']);
  await page.locator('[data-view=seen]').first().click();assert.deepEqual(await names(page),['Dubbelspel','Het orkest']);
  // A rating of zero is shown; a missing rating is not shown as anything.
  assert.equal(await page.getByRole('img',{name:'Beoordeling 0'}).count(),1);assert.equal(await page.getByRole('img',{name:/^Beoordeling/}).count(),1);
  await openPanel(page,'film-filter-panel');await page.locator('#film-filters [name=query]').fill('z');
  assert.deepEqual(await names(page),['Zeven winters','Zoutgrens']);assert.equal(await page.locator('.view-switch [aria-pressed=true]').count(),0);
  await page.locator('#film-filters [name=query]').fill('dubbel');assert.deepEqual(await names(page),['Dubbelspel']);
  await page.locator('[data-view=list]').first().click();assert.equal((await names(page)).length,3);
  // Another tab keeps the order that was chosen; clearing the filters resets it.
  await page.locator('#film-filters [name=sort]').selectOption('newest');await page.locator('[data-view=seen]').first().click();
  assert.equal(await page.locator('#film-filters [name=sort]').inputValue(),'newest');await page.getByRole('button',{name:'Filters wissen'}).click();
  assert.equal(await page.locator('#film-filters [name=sort]').inputValue(),'title');
  await close();
 },
 async 'Series: afvinken legt vandaag vast, ongedaan maken herstelt de status'(){
  const {page,close}=await open();const {series}=await seed(page);await go(page,'series');
  const tick=page.getByRole('button',{name:'S1 A1 van Havenstad Negen vandaag gezien'});
  assert.ok(await tick.evaluate(e=>e.offsetWidth>=44&&e.offsetHeight>=44));assert.equal(await page.locator('.tick').count(),1);
  assert.equal(await status(page,series),'backlog');
  // Not seen yet, so an empty ring.
  assert.equal(await tick.locator('path').evaluate(e=>getComputedStyle(e).opacity),'0');
  await tick.focus();await page.keyboard.press('Enter');await page.getByText('S1 A1 van Havenstad Negen staat op gezien.').waitFor();
  const today=await page.evaluate(()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam'}).format(new Date()));
  assert.deepEqual(await watches(page),[[today,'day',45,'estimate',false]]);assert.equal(await status(page,series),'inProgress');
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'S1 A2 van Havenstad Negen vandaag gezien');
  await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,1,1);
  await page.waitForFunction(id=>{try{return globalThis.appContext.data.mediaTitles.find(t=>t.id===id).status==='backlog';}catch{return false;}},series);
  await tick.waitFor();assert.equal(await page.locator('.undo-bar').count(),0);
  // The last known episode leaves no button behind.
  for(const n of [1,2,3]){await rested(page);await page.getByRole('button',{name:'S1 A'+n+' van Havenstad Negen vandaag gezien'}).click();await settled(page,n+1,1);}
  await page.getByText('Geen volgende bekend').waitFor();assert.equal(await page.locator('.tick').count(),0);
  await close();
 },
 async 'Series: dubbel tikken en een vastgehouden toets tellen één keer'(){
  const {page,close}=await open();await seed(page);await go(page,'series');
  const box=await page.locator('.tick').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;let count=0;
  for(const gap of [40,150,400]){
   await page.mouse.click(x,y);await page.waitForTimeout(gap);await page.mouse.click(x,y);await page.waitForTimeout(150);
   count++;await rested(page);assert.equal((await watches(page)).length,count,gap+' ms');
   if(count===2){await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,2,1);}
   await rested(page);
  }
  // Undo what is left, then hold Enter as the keyboard repeats it.
  await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,3,2);await rested(page);
  await page.locator('.tick').focus();
  for(let i=0;i<30;i++){await page.keyboard.down('Enter');await page.waitForTimeout(i?30:500);}
  await page.keyboard.up('Enter');await rested(page);assert.equal((await watches(page)).length,4);await close();
 },
 async 'pagina van een film: gezien, ongedaan maken, favoriet en regels die open blijven'(){
  const {page,close}=await open();await seed(page);await go(page,'library');await page.locator('.film-row').filter({hasText:'Zoutgrens'}).click();
  const film=()=>page.evaluate(()=>{const {status,favorite,notes}=globalThis.appContext.data.mediaTitles.find(t=>t.title==='Zoutgrens');return {status,favorite,notes};});
  const poster=await page.locator('.detail-cover').boundingBox();assert.ok(Math.abs(poster.height/poster.width-1.5)<.02);
  // Little text at first: rare actions and every form are out of sight.
  assert.equal(await page.locator('#film-detail :is(input,select,textarea):visible').count(),0);assert.equal(await page.getByRole('button',{name:'Film verwijderen'}).isVisible(),false);
  await page.locator('.detail-main').focus();await page.keyboard.press('Enter');await settled(page,1,0);
  await page.getByText('Zoutgrens staat op gezien.').waitFor();assert.equal((await film()).status,'watched');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Nog een keer gezien');
  await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,1,1);await page.getByRole('button',{name:'Gezien',exact:true}).waitFor();assert.equal((await film()).status,'backlog');
  await page.getByRole('button',{name:'Favoriet'}).click();await page.locator('.detail-star[aria-pressed=true]').waitFor();assert.deepEqual(await film(),{status:'backlog',favorite:true,notes:''});
  // An open line stays open after saving, on this title only.
  await page.locator('[data-row=rating] > summary').click();await page.locator('#film-rating [name=score]').selectOption('7.5');await page.locator('#film-rating [type=submit]').click();
  await page.locator('[data-row=rating] .detail-value').filter({hasText:'7,5'}).waitFor();assert.ok(await page.locator('#film-rating').isVisible());
  await page.getByRole('button',{name:'Meer',exact:true}).click();await page.getByRole('button',{name:'Film verwijderen'}).waitFor();assert.equal(await page.getByRole('button',{name:'Meer',exact:true}).getAttribute('aria-expanded'),'true');
  await closeDetail(page);await page.locator('.film-row').filter({hasText:'Ruis'}).click();assert.equal(await page.locator('#detail-more').isVisible(),false);assert.equal(await page.locator('[data-row][open]').count(),0);
  await close();
 },
 async 'pagina van een serie: seizoen openen, afvinken op de eigen plek en de rest in één keer'(){
  const {page,close}=await open();const {series}=await seed(page);await go(page,'series');await page.locator('[data-series-id="'+series+'"]').click();
  const season=page.locator('.season'),ticks=season.locator('.tick');
  assert.equal(await season.locator('.episode:visible').count(),0);assert.match(await season.locator('summary').textContent(),/0 van 3/);
  await season.locator('summary').click();assert.equal(await ticks.count(),3);await ticks.last().scrollIntoViewIfNeeded();
  // Two different episodes tapped quickly both count: neither has moved.
  const spots=[];for(const el of await ticks.all())spots.push(await el.boundingBox());
  const tap=b=>page.mouse.click(b.x+b.width/2,b.y+b.height/2);
  await tap(spots[0]);await settled(page,1,0);await tap(spots[0]);await tap(spots[1]);await settled(page,2,0);
  assert.equal(await season.locator('.episode .tick-done').count(),2);assert.match(await season.locator('summary').textContent(),/2 van 3/);
  await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,2,1);assert.equal(await ticks.count(),2);
  // Today for one episode; no invented date for the rest of a season.
  await season.getByRole('button',{name:'Alle 2 resterende gezien'}).click();await settled(page,4,1);
  assert.deepEqual((await watches(page)).filter(w=>!w[4]).map(w=>[w[1],w[3]]).sort(),[['day','estimate'],['unknown','estimate'],['unknown','estimate']]);
  assert.equal(await season.locator('.episode .tick').count(),0);assert.match(await page.locator('#series-progress').textContent(),/3 van 3/);await close();
 },
 async 'getypte tekst blijft staan na ster, Gezien, een ander formulier en afvinken'(){
  const {page,close}=await open();const {series}=await seed(page);await go(page,'library');await page.locator('.film-row').filter({hasText:'Zoutgrens'}).click();
  const note=page.locator('#film-edit [name=notes]'),stored=()=>page.evaluate(()=>globalThis.appContext.data.mediaTitles.find(t=>t.title==='Zoutgrens').notes);
  await page.locator('[data-row=notes] > summary').click();await note.fill('Half getypt');
  await page.getByRole('button',{name:'Favoriet'}).click();await page.locator('.detail-star[aria-pressed=true]').waitFor();
  assert.equal(await note.inputValue(),'Half getypt');assert.ok(await note.isVisible());assert.ok(await page.locator('#film-edit [name=favorite]').isChecked());
  await page.locator('.detail-main').click();await settled(page,1,0);assert.equal(await note.inputValue(),'Half getypt');
  await page.locator('[data-row=rating] > summary').click();await page.locator('#film-rating [name=score]').selectOption('6');await page.locator('#film-rating [type=submit]').click();
  await page.locator('[data-row=rating] .detail-value').filter({hasText:'6'}).waitFor();assert.equal(await note.inputValue(),'Half getypt');assert.equal(await stored(),'');
  // A change of the same field from elsewhere stays visible as such.
  await page.evaluate(async()=>{const {executeFilmAction}=await import('./js/domain/films.js'),t=globalThis.appContext.data.mediaTitles.find(t=>t.title==='Zoutgrens');await executeFilmAction(globalThis.appContext,{type:'editMovie',titleId:t.id,title:t.title,notes:'Van elders',favorite:t.favorite});});
  await page.locator('#film-edit').getByText('Dit veld is intussen gewijzigd').waitFor();assert.equal(await note.inputValue(),'Half getypt');
  // The notice stays when something else is saved after it.
  await page.getByRole('button',{name:'Favoriet'}).click();await page.locator('.detail-star[aria-pressed=false]').waitFor();
  assert.equal(await note.inputValue(),'Half getypt');assert.equal(await page.locator('#film-edit').getByText('Dit veld is intussen gewijzigd').count(),1);
  await page.locator('#film-edit [type=submit]').click();await page.locator('[data-row=notes] .detail-value').filter({hasText:'Ingevuld'}).waitFor();
  await page.waitForFunction(()=>{try{return globalThis.appContext.data.mediaTitles.find(t=>t.title==='Zoutgrens').notes==='Half getypt';}catch{return false;}});
  assert.equal(await page.locator('#film-edit').getByText('Dit veld is intussen gewijzigd').count(),0);
  // Another title starts clean.
  await note.fill('Niet voor een ander');await closeDetail(page);await page.locator('.film-row').filter({hasText:'Ruis'}).click();assert.equal(await note.inputValue(),'');
  await go(page,'series');await page.locator('[data-series-id="'+series+'"]').click();await openDetail(page);
  const add=page.locator('[id^=series-episode-add-]');await rested(page);await add.locator('[name=number]').fill('4');await add.locator('[name=label]').fill('Slot');
  await page.locator('.detail-next .tick').click();await settled(page,2,0);assert.equal(await add.locator('[name=label]').inputValue(),'Slot');
  // A form that was saved is empty again.
  await add.locator('[type=submit]').click();await page.locator('.season summary').filter({hasText:'1 van 4'}).waitFor();assert.equal(await add.locator('[name=label]').inputValue(),'');
  await close();
 },
 async 'pagina van een serie: tikken tijdens het opslaan en ruimte onder de balk'(){
  const {page,close}=await open();const {series}=await seed(page);await go(page,'series');await page.locator('[data-series-id="'+series+'"]').click();await page.locator('.season summary').click();
  // Three taps in one go: the second and third fall within the first save.
  await page.evaluate(()=>{for(const el of [...document.querySelectorAll('.season .tick')])for(let i=0;i<2;i++)el.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}));});
  await settled(page,3,0);await page.waitForTimeout(200);assert.equal((await watches(page)).length,3);assert.equal(await page.locator('.season .tick').count(),0);
  await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,3,1);await rested(page);
  await page.evaluate(()=>{const el=document.querySelector('.season .tick');el.click();});await settled(page,4,1);await rested(page);
  await page.getByRole('button',{name:'Ongedaan maken'}).click();await settled(page,4,2);await rested(page);
  // The bar never hides the end of the page.
  await page.locator('.detail-next .tick').click();await page.locator('.undo-bar').waitFor();await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  const gap=await page.evaluate(()=>document.querySelector('.undo-bar').getBoundingClientRect().top-document.querySelector('.film-detail').getBoundingClientRect().bottom);assert.ok(gap>=0,'gap '+gap);
  await close();
 },
 async 'toets: herhalen telt nooit mee, ook niet na ongedaan maken'(){
  const {page,close}=await open();const {series}=await seed(page);await go(page,'series');await page.locator('[data-series-id="'+series+'"]').click();
  const hold=async()=>{await page.keyboard.down('Enter');await page.waitForTimeout(1100);for(let i=0;i<12;i++){await page.keyboard.down('Enter');await page.waitForTimeout(30);}await page.keyboard.up('Enter');};
  await page.locator('.detail-next .tick').focus();await hold();assert.equal((await watches(page)).length,1);await rested(page);
  await page.getByRole('button',{name:'Ongedaan maken'}).focus();await hold();await settled(page,1,1);await rested(page);
  await page.locator('.detail-next .tick').click();await settled(page,2,1);await rested(page);
  await page.getByRole('button',{name:'Ongedaan maken'}).focus();await page.keyboard.press('Enter');await settled(page,2,2);await page.keyboard.press('Enter');await page.waitForTimeout(200);
  assert.equal((await watches(page)).length,2);await close();
 },
 async 'Terugblik: jaar, maanden, onbekend blijft onbekend en dezelfde telling als alle cijfers'(){
  const {page,close}=await open();await go(page,'history');await page.getByText('Nog geen kijkgeschiedenis').waitFor();const {series}=await seed(page);
  await page.evaluate(async id=>{
   const {applyFilmAction:F}=await import('./js/domain/films.js'),{applySeriesAction:S}=await import('./js/domain/series.js'),{merge}=await import('./js/data/foundation.js');
   await globalThis.appContext.update(start=>{
    delete start.__pwaSync;let d=start;const run=(f,a)=>{const x=f(d,a);d=x.data;return x.entityId;},timeZone='Europe/Amsterdam',film=t=>d.mediaTitles.find(x=>x.title===t).id;
    run(F,{type:'logMovieWatch',titleId:film('Zoutgrens'),day:'2024-03-05',timeZone,durationMinutes:100,durationSource:'actual'});
    run(F,{type:'logMovieWatch',titleId:film('Het orkest'),day:(new Date().getFullYear()+1)+'-02-07',timeZone,durationMinutes:100,durationSource:'actual'});
    run(F,{type:'logMovieWatch',titleId:film('Ruis'),day:'2024-01-02',timeZone,durationMinutes:null});
    run(F,{type:'voidMovieWatch',recordId:run(F,{type:'logMovieWatch',titleId:film('Het orkest'),day:'2024-02-02',timeZone,durationMinutes:90,durationSource:'actual'})});
    run(F,{type:'logMovieWatch',titleId:film('Zeven winters'),day:null,durationMinutes:80,durationSource:'actual'});
    const eps=d.episodes.filter(e=>e.titleId===id||d.seasons.find(s=>s.id===e.seasonId)?.titleId===id).map(e=>e.id);
    run(S,{type:'logEpisodes',titleId:id,episodeIds:eps.slice(0,2),day:'2024-03-09',timeZone,useRuntime:true});
    // The same episode logged on two devices: disputed until it is solved.
    const log={type:'logEpisodes',titleId:id,cycleId:d.watchCycles.find(c=>c.titleId===id).id,episodeIds:[eps[2]],day:'2024-03-01',timeZone,useRuntime:true};
    return merge(S(d,log).data,S(d,log).data);
   });
  },series);
  await page.locator('#lookback-summary h2').filter({hasText:'3 uur gekeken'}).waitFor();assert.equal(await page.locator('#lookback-year').inputValue(),'2024');
  const summary=await page.locator('#lookback-summary').textContent();assert.match(summary,/2 films · 2 afleveringen · 2 betwist, telt niet mee/);assert.match(summary,/1 uur 40 min werkelijk1 uur 30 min geschat/);assert.match(summary,/1 kijkmoment zonder bekende duur/);
  assert.deepEqual(await page.locator('[data-part] > summary > :first-child').allTextContents(),['Maart','Januari','In de toekomst','Zonder datum']);
  assert.deepEqual(await page.locator('[data-part][open] strong').allTextContents(),['Havenstad Negen','Zoutgrens']);
  assert.match(await page.locator('.lookback-title').first().textContent(),/2 afleveringen · 2 betwist, telt niet mee9 mrt/);
  await page.locator('[data-part=undated] > summary').click();await page.locator('[data-part=undated] strong').filter({hasText:'Zeven winters'}).waitFor();
  // A day that has yet to come has no year here, counts nowhere, and stays visible.
  assert.equal(await page.locator('#lookback-year option').first().textContent(),String(await page.evaluate(()=>new Date().getFullYear())));
  await page.locator('[data-part=future] > summary').click();await page.locator('[data-part=future] strong').filter({hasText:'Het orkest'}).waitFor();
  // The figures open on the same year and count the same.
  await page.locator('[data-lookback=analysis]').click();assert.equal(await page.locator('#analysis-year').inputValue(),'2024');
  assert.deepEqual(await page.locator('#analysis-results .media-summary-value').allTextContents(),['2','2','100 min','90 min']);assert.equal(await page.evaluate(()=>document.activeElement.dataset.lookback),'months');
  assert.equal(await page.locator('.analysis-table:visible').count(),0);
  await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.dataset.lookback),'analysis');assert.ok(await page.locator('[data-part=undated]').evaluate(e=>e.open));
  // Every record, also the withdrawn and disputed ones.
  await page.locator('[data-lookback=history]').click();assert.equal(await page.locator('[data-history-watch]').count(),9);assert.equal(await page.getByText(/^Ingetrokken/).count(),1);
  await page.locator('[data-lookback=months]').click();const now=await page.locator('#lookback-year option').first().textContent();await page.locator('#lookback-year').selectOption(now);
  await page.getByText('Nog niets gezien in '+now).waitFor();await page.locator('#lookback-year').selectOption('2024');
  await page.locator('.lookback-title').filter({hasText:'Zoutgrens'}).click();await page.locator('#film-detail h2').filter({hasText:'Zoutgrens'}).waitFor();
  assert.equal(await page.locator('#film-watch [name=day]').getAttribute('max'),await page.evaluate(()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam'}).format(new Date())));
  await go(page,'history');assert.equal(await page.locator('#lookback-year').inputValue(),'2024');
  await close();
 },
 async 'Terugblik: meer dan vijftig titels, met behoud van plek en focus'(){
  const {page,close}=await open();await page.evaluate(async()=>{const {applyFilmAction:F}=await import('./js/domain/films.js');await globalThis.appContext.update(d=>{for(let i=0;i<55;i++){const x=F(d,{type:'addMovie',title:'Film '+i});d=F(x.data,{type:'logMovieWatch',titleId:x.entityId,day:'2024-03-05',timeZone:'Europe/Amsterdam'}).data;}return d;});});
  await go(page,'history');assert.equal(await page.locator('.lookback-title').count(),50);await page.getByRole('button',{name:'Meer titels'}).focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('.lookback-title').count(),55);assert.ok(await page.locator('.lookback-title').nth(50).evaluate(e=>e===document.activeElement));
  await page.keyboard.press('Enter');await page.locator('#film-detail h2').waitFor();await go(page,'history');assert.equal(await page.locator('.lookback-title').count(),55);await close();
 },
 async 'Start: verder kijken, zoeken en doorgaan naar de juiste lijst'(){
  const {page,close}=await open();await page.getByText('Nog geen kijkgegevens',{exact:true}).waitFor();await seed(page);
  assert.deepEqual(await page.locator('.cover-strip strong').allTextContents(),['Ruis','Zeven winters']);
  assert.match(await page.locator('[data-shelf=movie]').textContent(),/3 op de lijst1 bezig/);assert.match(await page.locator('[data-shelf=series]').textContent(),/2 op de lijst0 bezig/);
  await page.getByRole('searchbox').fill('haven');await page.locator('[data-dashboard-title]:visible').click();
  await page.locator('#film-detail h2').filter({hasText:'Havenstad Negen'}).waitFor();assert.equal(await page.locator('[data-library]').getAttribute('data-library'),'series');
  assert.equal(await page.locator('.library-browse').isVisible(),false);await closeDetail(page);
  assert.equal(await page.evaluate(()=>document.activeElement.querySelector('strong').textContent),'Havenstad Negen');
  await go(page,'overview');await page.locator('[data-shelf=movie]').click();assert.equal((await names(page)).length,3);
  await close();
 },
 async 'conflict: zichtbaar op Start en in de lijst, niet af te vinken'(){
  const {page,close}=await open();await seed(page);
  // Two devices set another status on their own; the merge keeps both as a conflict.
  await page.evaluate(async()=>{
   const {applySeriesAction:S}=await import('./js/domain/series.js'),{merge}=await import('./js/data/foundation.js');
   await globalThis.appContext.update(d=>{delete d.__pwaSync;const titleId=d.mediaTitles.find(t=>t.title==='Havenstad Negen').id,a=S(d,{type:'setSeriesStatus',titleId,status:'paused'}).data,b=S(d,{type:'setSeriesStatus',titleId,status:'watched'}).data;return merge(a,b);});
  });
  await page.getByRole('alert').filter({hasText:'1 titel heeft een conflict in de geschiedenis'}).waitFor();
  await page.getByRole('button',{name:'Series met een conflict bekijken'}).click();
  assert.deepEqual(await names(page),['Havenstad Negen']);await page.locator('.tile-badge-alert').waitFor();assert.equal(await page.locator('.tick').count(),0);
  await page.locator('[data-view=list]').first().click();assert.ok((await names(page)).includes('Havenstad Negen'));
  // The page of the title says so first and records nothing until it is solved.
  await page.locator('.film-row').filter({hasText:'Havenstad Negen'}).click();await page.locator('#film-detail [role=alert]').filter({hasText:'Los dit eerst op'}).waitFor();
  assert.equal(await page.locator('#film-detail :is(.tick,.detail-main,form)').count(),0);
  await page.getByRole('button',{name:'Kies Gepauzeerd'}).click();await page.locator('#film-detail .detail-next .tick').waitFor();assert.equal(await page.locator('#film-detail .notice').count(),0);
  await close();
 },
 async 'omslag gelijk na herstart, zes breedtes en alle thema’s'(){
  const {page,close}=await open();await seed(page);await addFilm(page,'Een uitzonderlijk lange filmtitel met Hottentottententententoonstelling');
  const drawing=()=>page.locator('.film-row').filter({hasText:'Zoutgrens'}).locator('.cover').innerHTML(),before=await drawing();
  await lock(page);assert.equal(await page.locator('.cover').count(),0);await page.reload();await unlock(page);await go(page,'library');assert.equal(await drawing(),before);
  for(const [w,h] of [[320,640],[390,844],[640,400],[768,1024],[1024,768],[1280,800]]){
   await page.setViewportSize({width:w,height:h});
   for(const screen of ['overview','library','series','history']){await go(page,screen);assert.equal(await width(page),0,screen+' '+w);}
   for(const screen of ['library','series']){await go(page,screen);await page.locator('.film-row').first().click();await openDetail(page);assert.equal(await width(page),0,'detail '+screen+' '+w);await closeDetail(page);}
  }
  // Wide screens keep the covers beside the open title.
  await go(page,'library');await page.locator('.film-row').first().click();assert.ok(await page.locator('.library-browse').isVisible());assert.equal(await width(page),0);
  const contrast=await page.evaluate(()=>{
   const rgb=c=>c.match(/[\d.]+/g).map(Number),lum=c=>{const [r,g,b]=rgb(c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
   const back=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor,p=rgb(c);if(p.length<4||p[3]===1)return c;}return 'rgb(255,255,255)';};
   const probe=document.createElement('button');probe.className='btn btn-primary';probe.textContent='x';document.querySelector('.library').append(probe);
   // The accent as text on the page background, as in the navigation.
   const accent=document.createElement('a');accent.href='#';accent.textContent='x';document.body.append(accent);
   const out=[];for(const theme of ['light','dark','black','navy','soft','contrast']){document.documentElement.dataset.pwaTheme=theme;
    for(const e of [probe,accent,...document.querySelectorAll('.tile-text strong,.tile-sub,.view-switch button')]){const c=getComputedStyle(e);if(c.transitionDuration!=='0s')e.style.setProperty('transition','none');const a=lum(getComputedStyle(e).color),b=lum(back(e));out.push([theme,e.className||e.tagName,(Math.max(a,b)+.05)/(Math.min(a,b)+.05)]);}}
   return out.filter(x=>x[2]<4.5);
  });
  assert.deepEqual(contrast,[]);await close();
 }
};
// Each probe has its own browser context, so they can run side by side.
await Promise.all(Object.entries(probes).map(async([name,probe])=>{try{await probe();console.log('PASS: '+name);}catch(e){failed++;console.log('FAIL: '+name+'\n'+e.stack);}}));
await site.close();if(failed)process.exitCode=1;
