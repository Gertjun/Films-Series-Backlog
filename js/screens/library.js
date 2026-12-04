import {h,formValues} from '../core/dom.js';
import {card,emptyState} from '../core/ui.js';
import {STATUS_LABELS,listFilms,executeFilmAction,matchingFilms,normalizeTitle} from '../domain/films.js';
import {executeCommand} from '../domain/mutations.js';
const button=(text,fn,cls='btn')=>h('button',{type:'button',class:cls,onClick:fn},text);
const field=(label,control)=>h('label',{class:'field'},h('span',{},label),control);
function select(name,options,value){const el=h('select',{name},options.map(([v,l])=>h('option',{value:v},l)));el.value=String(value);return el;}
function form(id,fields,label,submit,ctx){
 const status=h('p',{class:'form-error',role:'alert',hidden:true}),save=h('button',{type:'submit',class:'btn btn-primary'},label);
 const el=h('form',{id,class:'stack'},fields,status,save);
 el.addEventListener('submit',async e=>{e.preventDefault();if(save.disabled)return;save.disabled=true;status.hidden=true;
  try{const result=await submit(formValues(el));if(result!==false)ctx.toast('Opgeslagen.','ok');}
  catch(err){status.textContent=err.message;status.hidden=false;ctx.toast(err.message,'error');}
  finally{save.disabled=false;}
 });return el;
}
async function action(ctx,cmd){try{await executeFilmAction(ctx,cmd);ctx.toast('Opgeslagen.','ok');}catch(e){ctx.toast(e.message,'error');}}
const options=Object.entries(STATUS_LABELS);
const ratingOptions=[['','Niet beoordeeld'],...Array.from({length:21},(_,i)=>[String(i/2),String(i/2).replace('.',',')])];
const priorityOptions=Array.from({length:6},(_,i)=>[String(i),String(i)]);
const collectionOptions=d=>[...d.collections].sort((a,b)=>a.name.localeCompare(b.name,'nl')||a.id.localeCompare(b.id)).map(c=>[c.id,c.name]);
const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;
const watchLabel=r=>(r.voided?'Ingetrokken · ':'')+(r.effectiveAt??'Datum onbekend')+' · '+(r.durationMinutes===null?'Duur onbekend':r.durationMinutes+' min'+(r.durationSource==='estimate'?' (geschat)':''));
function viewingFields(r={}){
 return [field('Kijkdatum (optioneel)',h('input',{name:'day',type:'date',value:r.datePrecision==='day'?r.effectiveAt:''})),
 field('Kijktijd in minuten (optioneel)',h('input',{name:'minutes',type:'number',min:1,max:100000,step:1,value:r.durationMinutes??''})),
 field('Soort kijktijd',select('source',[['actual','Werkelijk'],['estimate','Geschat']],r.durationSource==='estimate'?'estimate':'actual'))];
}
export function renderLibrary(root,ctx){
 // State exists only in the currently rendered screen, never in localStorage.
 const old=root.querySelector('#film-filters'),filter=old?formValues(old):{};
 const selected=root.querySelector('[data-film-detail]')?.dataset.filmDetail;
 const oldScroll=root.querySelector('#film-list')?.scrollTop??0;
 const data=ctx.data,detail=h('div',{id:'film-detail'}),list=h('div',{id:'film-list',class:'film-list'});
 const add=form('film-add',[field('Filmtitel',h('input',{name:'title',required:true,maxlength:500,autocomplete:'off'}))],'Film toevoegen',async v=>{
  const duplicate=matchingFilms(ctx.data,v.title).length>0;
  if(duplicate&&!ctx.confirm('Een film met deze titel bestaat al, mogelijk bij Verwijderd. Toch toevoegen?'))return false;
  await executeFilmAction(ctx,{type:'addMovie',title:v.title,allowDuplicate:duplicate});
 },ctx);
 const filters=h('form',{id:'film-filters',class:'film-filters'},
  field('Zoeken',h('input',{name:'query',type:'search',value:filter.query??'',placeholder:'Zoek filmtitel',autocomplete:'off'})),
  field('Status',select('status',[['all','Alle statussen'],...options,['conflict','Conflict']],filter.status??'all')),
  field('Sorteren',select('sort',[['title','Titel A–Z'],['priority','Prioriteit'],['newest','Nieuwste'],['rating','Beoordeling']],filter.sort??'title')),
  field('Prioriteit',select('priority',[['all','Alle prioriteiten'],...priorityOptions],filter.priority??'all')),
  field('Beoordeling',select('rating',[['all','Alle beoordelingen'],['rated','Beoordeeld'],['unrated','Niet beoordeeld']],filter.rating??'all')),
  field('Collectie',select('collection',[['all','Alle collecties'],...collectionOptions(data)],filter.collection??'all')),
  h('label',{class:'check'},h('input',{type:'checkbox',name:'favorite',checked:!!filter.favorite}),'Alleen favorieten'),
  h('label',{class:'check'},h('input',{type:'checkbox',name:'removed',checked:!!filter.removed}),'Verwijderde films'),
  button('Filters wissen',()=>{filters.reset();filters.elements.query.value='';filters.elements.status.value='all';filters.elements.sort.value='title';filters.elements.priority.value='all';filters.elements.rating.value='all';filters.elements.collection.value='all';filters.elements.favorite.checked=false;filters.elements.removed.checked=false;renderRows();},'btn btn-ghost'));
 function open(id){
  const t=ctx.data.mediaTitles.find(x=>x.id===id);if(!t){detail.replaceChildren();return;}
  detail.replaceChildren(renderFilmDetail(t,ctx,()=>detail.replaceChildren()));
 }
 function renderRows(){
  const v=formValues(filters),d=ctx.data,rows=listFilms(d,{...v,favorite:!!v.favorite,removed:!!v.removed});
  list.replaceChildren(h('p',{class:'hint',role:'status'},rows.length+' films'),...(rows.length?rows.map(t=>{
   const conflicts=d.historyConflicts.some(c=>c.aggregateId===t.id&&c.state==='open');
   const rating=d.ratings.find(r=>r.titleId===t.id&&r.cycleId===null)?.score??null;
   return h('button',{type:'button',class:'film-row',dataset:{filmId:t.id},onClick:()=>open(t.id)},
    h('span',{class:'film-poster-placeholder','aria-hidden':'true'},'▣'),
    h('span',{class:'film-row-main'},h('strong',{},t.title),h('span',{class:'hint'},conflicts?'Conflict – status onzeker':STATUS_LABELS[t.status]+' · Prioriteit '+t.priority)),
    h('span',{class:'film-row-end'},t.favorite?'★':'',rating===null?'—':String(rating)));
  }):[emptyState('Nog geen titels','Voeg een film toe of pas de filters aan.')]));
 }
 filters.addEventListener('submit',e=>e.preventDefault());filters.addEventListener('input',renderRows);filters.addEventListener('change',renderRows);
 root.replaceChildren(card('Films toevoegen',add),card('Bibliotheek',filters,list),detail);renderRows();list.scrollTop=oldScroll;if(selected)open(selected);
}
function renderFilmDetail(t,ctx,close){
 const d=ctx.data,conflicts=d.historyConflicts.filter(c=>c.aggregateId===t.id&&c.state==='open'),removed=t.removedAt!==null;
 const rating=d.ratings.find(r=>r.titleId===t.id&&r.cycleId===null)?.score??null;
 const watches=d.watchRecords.filter(r=>r.titleId===t.id).sort((a,b)=>b.createdAt-a.createdAt);
 const content=[button('Detail sluiten',close,'btn btn-ghost'),h('h2',{},t.title)];
 if(conflicts.length){
  content.push(h('p',{role:'alert',class:'form-error'},'Historisch conflict. Los dit eerst op; de weergegeven status is niet gezaghebbend.'));
  for(const c of conflicts.filter(c=>c.kind==='status'))for(const id of c.eventIds){const e=d.events.find(e=>e.id===id);content.push(button('Kies '+STATUS_LABELS[e.kind==='titleAdded'?'backlog':e.payload.status],async()=>{try{await executeCommand(ctx,{type:'resolveStatusConflict',conflictId:c.id,chosenEventId:id});ctx.toast('Conflict opgelost.','ok');}catch(e){ctx.toast(e.message,'error');}}));}
  for(const c of conflicts.filter(c=>c.kind==='duplicateWatch')){
   content.push(h('p',{},'Mogelijk dubbel geregistreerde kijkmomenten. Kies bewust welke registraties geldig blijven.'));
   content.push(button('Alle kijkmomenten behouden',()=>{if(ctx.confirm('Bevestig dat dit verschillende kijkmomenten zijn.'))return action(ctx,{type:'resolveMovieWatchConflict',conflictId:c.id,action:'keepAll'});}));
   for(const id of c.eventIds){
    const e=d.events.find(e=>e.id===id),r=d.watchRecords.find(r=>r.id===e?.entityId);
    if(r)content.push(button('Alleen dit moment behouden: '+watchLabel(r)+' · ronde '+(d.watchCycles.find(x=>x.id===r.cycleId)?.number??'—'),()=>{if(ctx.confirm('Andere mogelijke duplicaten intrekken? De historie blijft behouden.'))return action(ctx,{type:'resolveMovieWatchConflict',conflictId:c.id,action:'keepOne',chosenEventId:id});}));
   }
  }
 }else if(removed){
  content.push(h('p',{class:'hint'},'Logisch verwijderd. De kijkgeschiedenis blijft bewaard.'),button('Film herstellen',()=>action(ctx,{type:'restoreMovie',titleId:t.id}),'btn btn-primary'));
 }else{
  content.push(form('film-edit',[field('Titel wijzigen',h('input',{name:'title',value:t.title,required:true,maxlength:500})),field('Notities',h('textarea',{name:'notes',maxlength:10000,rows:3},t.notes)),h('label',{class:'check'},h('input',{type:'checkbox',name:'favorite',checked:t.favorite}),'Favoriet')],'Details opslaan',async v=>{
   const duplicate=normalizeTitle(v.title)!==normalizeTitle(t.title)&&matchingFilms(ctx.data,v.title,t.id).length>0;
   if(duplicate&&!ctx.confirm('Een andere film heeft deze titel. Toch wijzigen?'))return false;
   await executeFilmAction(ctx,{type:'editMovie',titleId:t.id,title:v.title,notes:v.notes,favorite:!!v.favorite,allowDuplicate:duplicate});
  },ctx));
  content.push(form('film-status',[field('Filmstatus',select('status',options,t.status))],'Status opslaan',v=>executeFilmAction(ctx,{type:'setMovieStatus',titleId:t.id,status:v.status}),ctx),
   form('film-priority',[field('Prioriteit',select('priority',priorityOptions,t.priority))],'Prioriteit opslaan',v=>executeFilmAction(ctx,{type:'setMoviePriority',titleId:t.id,priority:Number(v.priority)}),ctx),
   form('film-rating',[field('Beoordeling',select('score',ratingOptions,rating??''))],'Beoordeling opslaan',v=>executeFilmAction(ctx,{type:'setMovieRating',titleId:t.id,score:v.score===''?null:Number(v.score)}),ctx),
   form('film-watch',[field('Kijkdatum (optioneel)',h('input',{name:'day',type:'date'})),field('Kijktijd in minuten (optioneel)',h('input',{name:'minutes',type:'number',min:1,max:100000,step:1})),field('Soort kijktijd',select('source',[['actual','Werkelijk'],['estimate','Geschat']],'actual'))],watches.some(r=>!r.voided)?'Opnieuw bekeken registreren':'Bekeken registreren',v=>executeFilmAction(ctx,{type:'logMovieWatch',titleId:t.id,day:v.day||null,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,durationMinutes:v.minutes===''?null:Number(v.minutes),durationSource:v.source}),ctx),
   form('film-collection-existing',[field('Bestaande collectie',select('collectionId',[['','Kies een collectie'],...collectionOptions(d)],''))],'Aan collectie toevoegen',v=>{if(!v.collectionId)throw Error('Kies een collectie.');return executeFilmAction(ctx,{type:'addMovieToCollection',titleId:t.id,collectionId:v.collectionId});},ctx),
   form('film-collection-new',[field('Nieuwe collectie',h('input',{name:'name',required:true,maxlength:500}))],'Collectie maken en toevoegen',v=>executeFilmAction(ctx,{type:'addMovieToCollection',titleId:t.id,name:v.name}),ctx),
   button('Film verwijderen',()=>{if(ctx.confirm('Film uit bibliotheek verwijderen? Kijkgeschiedenis blijft behouden.'))return action(ctx,{type:'removeMovie',titleId:t.id});},'btn btn-danger'));
 }
 const memberships=d.collectionMembers.filter(m=>m.titleId===t.id).map(m=>d.collections.find(c=>c.id===m.collectionId)?.name).filter(Boolean);
 content.push(h('h3',{},'Collecties'),h('p',{class:'hint'},memberships.length?memberships.join(' · '):'Geen collecties.'));
 content.push(h('h3',{},'Kijkmomenten'),watches.length?watches.map(r=>{
  const cycle=d.watchCycles.find(c=>c.id===r.cycleId);
  const editable=!removed&&!conflicts.length&&!r.voided;
  const score=d.ratings.find(x=>x.titleId===t.id&&x.cycleId===r.cycleId)?.score??null;
  return h('section',{class:'stack film-watch-row',dataset:{watchId:r.id}},
   h('p',{},'Ronde '+cycle.number+' · '+watchLabel(r)),
   h('p',{class:'hint'},'Beoordeling ronde: '+(score===null?'Niet beoordeeld':String(score).replace('.',','))),
   editable&&r.datePrecision!=='instant'?h('details',{},h('summary',{},'Kijkmoment corrigeren'),
    form('film-correct-'+r.id,viewingFields(r),'Correctie opslaan',v=>executeFilmAction(ctx,{type:'correctMovieWatch',recordId:r.id,day:v.day||null,timeZone:v.day===r.effectiveAt&&r.datePrecision==='day'?r.timeZone:zone(),durationMinutes:v.minutes===''?null:Number(v.minutes),durationSource:v.source}),ctx)):null,
   editable?h('details',{},h('summary',{},'Kijkronde beoordelen'),form('film-cycle-rating-'+r.id,[field('Beoordeling ronde',select('score',ratingOptions,score??''))],'Beoordeling ronde opslaan',v=>executeFilmAction(ctx,{type:'setMovieRating',titleId:t.id,cycleId:r.cycleId,score:v.score===''?null:Number(v.score)}),ctx)):null,
   editable?button('Intrekken',()=>{if(ctx.confirm('Kijkmoment intrekken? Het oorspronkelijke event blijft bewaard.'))return action(ctx,{type:'voidMovieWatch',recordId:r.id});},'btn btn-small'):null);
 }):h('p',{class:'hint'},'Nog geen kijkmomenten.'));
 return h('section',{class:'card card-pad stack film-detail',dataset:{filmDetail:t.id}},content);
}
