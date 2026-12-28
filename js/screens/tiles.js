import {h} from '../core/dom.js';
import {icon} from '../core/nav.js';
import {STATUS_LABELS,releaseYear} from '../domain/films.js';
import {executeSeriesAction,localDay} from '../domain/series.js';
import {cover} from './cover.js';

const UNDO_MS=10000;
export const iconButton=(label,paths,onClick,attributes={})=>h('button',{type:'button',class:'icon-btn',title:label,'aria-label':label,onClick,...attributes},icon(paths,''));
export const episodeCode=e=>'S'+(e.seasonNumber??e.season)+' A'+(e.number??e.episode);

// What a picture alone does not tell. An unknown rating is left out, never 0.
function badges(t,{conflict,rating,quiet}){
 return h('span',{class:'tile-badges'},
  conflict?h('span',{class:'tile-badge tile-badge-alert'},'Conflict'):['inProgress','paused','stopped'].includes(t.status)&&!quiet?h('span',{class:'tile-badge'},STATUS_LABELS[t.status]):null,
  t.favorite?h('span',{class:'tile-badge',role:'img','aria-label':'Favoriet'},'★'):null,
  rating===null?null:h('span',{class:'tile-badge',role:'img','aria-label':'Beoordeling '+String(rating).replace('.',',')},String(rating).replace('.',',')));
}
/** One title as a cover with its name on it; the whole cover opens the title. */
export function tile(t,{open,sub,note,conflict=false,rating=null,dataset,className='',action=null}){
 return h('div',{class:'tile '+className},
  h('button',{type:'button',class:'film-row',dataset,onClick:()=>open(t.id)},cover(t.id),badges(t,{conflict,rating,quiet:t.status==='inProgress'&&action!==null}),
   h('span',{class:'tile-text'},h('strong',{},t.title),sub?h('span',{class:'tile-sub'},sub):null),
   h('span',{class:'visually-hidden'},[t.type==='movie'?'Film':'Serie',conflict?'Conflict, status onzeker':STATUS_LABELS[t.status],note].filter(Boolean).join(' · '))),
  action);
}
export const filmSub=t=>[releaseYear(t),t.runtimeMinutes?t.runtimeMinutes+' min':null].filter(Boolean).join(' · ');

/** The next episode of a series and what the tile says about it. */
export function upNext(index,t){
 const progress=index.progress(t.id);
 if(progress.conflict)return {progress,episode:null,text:'Voortgang onzeker'};
 const episode=index.episodes(t.id).find(e=>e.id===progress.nextEpisodeId)??null;
 return {progress,episode,text:episode?episodeCode(episode):progress.upToDate?'Helemaal bij':progress.knownAired?'Geen volgende bekend':'Nog geen afleveringen'};
}
/** Round button that records the next episode as watched today, with undo. */
export function tick(root,ctx,t,{episode},data=ctx.data){
 const cycles=data.watchCycles.filter(c=>c.titleId===t.id),active=cycles.find(c=>c.status==='active');
 // A new round after a finished one is a choice of its own, made in the detail.
 if(!episode||t.removedAt!==null||(cycles.length&&!active))return null;
 const name=episodeCode(episode)+' van '+t.title;
 const el=h('button',{type:'button',class:'tick',dataset:{tick:t.id},title:'Gezien','aria-label':name+' vandaag gezien',onClick:async()=>{
  if(el.disabled)return;el.disabled=true;
  try{
   const {watchIds}=await executeSeriesAction(ctx,{type:'logEpisodes',titleId:t.id,cycleId:active?.id??null,episodeIds:[episode.id],day:localDay(),useRuntime:true,serviceId:null});
   focusTitle(root,t.id);
   offerUndo(root,name+' staat op gezien.',async()=>{
    await executeSeriesAction(ctx,{type:'voidEpisodeWatch',recordId:watchIds[0]});
    // Ticking puts the series on "Bezig"; undoing puts the old status back.
    if(t.status!=='inProgress'&&ctx.data.mediaTitles.find(x=>x.id===t.id)?.status==='inProgress')await executeSeriesAction(ctx,{type:'setSeriesStatus',titleId:t.id,status:t.status});
    focusTitle(root,t.id);
   },ctx);
  }catch(error){el.disabled=false;ctx.toast(error.message,'error');}
 }},icon(['m6 12.5 4 4 8-9'],''));
 return el;
}
// Saving draws the screen again; the keyboard focus goes back to the same title.
function focusTitle(root,id){
 const same=name=>[...root.querySelectorAll('[data-'+name+']')].find(el=>el.getAttribute('data-'+name)===id);
 (same('tick')??same('series-id')??same('dashboard-title'))?.focus({preventScroll:true});
}
function offerUndo(root,text,undo,ctx){
 root.querySelector('.undo-bar')?.remove();
 const bar=h('div',{class:'undo-bar',role:'status'});root.append(bar);
 const button=h('button',{type:'button',class:'btn btn-small',onClick:async()=>{
  button.disabled=true;
  try{await undo();ctx.toast('Ongedaan gemaakt.','ok');bar.remove();}catch(error){button.disabled=false;ctx.toast(error.message,'error');}
 }},'Ongedaan maken');
 bar.append(h('span',{},text),button);
 const expire=()=>{if(bar.contains(document.activeElement))setTimeout(expire,UNDO_MS);else bar.remove();};
 setTimeout(expire,UNDO_MS);
}
