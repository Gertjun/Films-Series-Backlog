import {h} from '../core/dom.js';
import {card,emptyState,chartCard} from '../core/ui.js';
import {analyzeYear,analysisDay} from '../domain/analytics.js';
const zone='Europe/Amsterdam';
const months=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const monthLabel=m=>months[Number(m.month.slice(5))-1]+(m.partial?'*':'');
const reason={noBaseline:'Geen bewezen beginstand',historyGap:'Historiegat',baselineMismatch:'Beginstand niet bewezen',checkpointIncomplete:'Checkpoint onvolledig',causalTimeAmbiguity:'Onzekere causale tijdvolgorde',missingTitleOrigin:'Titelherkomst ontbreekt',historicalConflict:'Historisch conflict',projectionMismatch:'Projectie niet gevalideerd'};
const fmt=n=>n.toLocaleString('nl-NL');
const minutes=n=>fmt(n)+' min';
const value=(n,unit=fmt)=>n===null?'Onbekend':unit(n);
const stat=(label,n,hint)=>h('section',{class:'card card-pad media-summary'},h('h3',{class:'card-title'},label),h('p',{class:'media-summary-value'},n),h('p',{class:'hint'},hint));
function table(headers,rows){
 return h('div',{class:'analysis-table-wrap',tabindex:'0','aria-label':'Gegevenstabel, horizontaal verschuifbaar'},h('table',{class:'analysis-table'},h('thead',{},h('tr',{},headers.map(x=>h('th',{scope:'col'},x)))),h('tbody',{},rows.map(r=>h('tr',{},r.map((v,i)=>h(i?'td':'th',i?{}:{scope:'row'},v)))))));
}
const svg=(name,attrs,...children)=>{
 const el=document.createElementNS('http://www.w3.org/2000/svg',name);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
 el.append(...children);return el;
};
function backlogPlot(report){
 const width=640,height=240,left=45,right=20,top=18,bottom=38,plotW=width-left-right,plotH=height-top-bottom;
 const counts=report.months.map(m=>m.backlog.byType?['movie','series'].map(t=>m.backlog.byType[t].backlog):null);
 const max=Math.max(1,...counts.filter(Boolean).flat()),x=i=>left+plotW*(report.months.length===1?.5:i/Math.max(1,report.months.length-1)),y=v=>top+plotH*(1-v/max);
 const node=svg('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Backlogstand films en series per maand. Onbekende maanden hebben geen lijn of punt.'});
 for(const v of [...new Set([0,Math.round(max/2),max])]){node.append(svg('line',{x1:left,x2:width-right,y1:y(v),y2:y(v),class:'analysis-gridline'}),svg('text',{x:left-7,y:y(v)+4,'text-anchor':'end',class:'analysis-axis'},String(v)));}
 for(let i=0;i<counts.length;i++){node.append(svg('text',{x:x(i),y:height-13,'text-anchor':'middle',class:'analysis-axis'},monthLabel(report.months[i])));if(!counts[i])node.append(svg('text',{x:x(i),y:top+12,'text-anchor':'middle',class:'analysis-axis'},'?'));}
 for(let k=0;k<2;k++){
  const cls=k?'analysis-series':'analysis-movie';
  for(let i=0;i<counts.length;i++)if(counts[i]){
   if(i>0&&counts[i-1])node.append(svg('line',{x1:x(i-1),y1:y(counts[i-1][k]),x2:x(i),y2:y(counts[i][k]),class:cls+' analysis-line'}));
   node.append(svg(k?'rect':'circle',k?{x:x(i)-4,y:y(counts[i][k])-4,width:8,height:8,class:cls}:{cx:x(i),cy:y(counts[i][k]),r:4,class:cls}));
  }
 }
 return node;
}
function barSegment(cls,percentage){const node=h('span',{class:cls});node.style.width=percentage+'%';return node;}
function viewingPlot(report){
 const max=Math.max(1,...report.months.map(m=>(m.viewing?.actualMinutes??0)+(m.viewing?.estimatedMinutes??0)));
 return h('div',{class:'analysis-bars',role:'img','aria-label':'Geregistreerde werkelijke en geschatte minuten per maand. Geen balk bij ontbrekende duur.'},report.months.map(m=>{
  const v=m.viewing,known=v&&(v.actualCount+v.estimatedCount)>0;
  return h('div',{class:'analysis-bar-row'},h('span',{},monthLabel(m)),h('div',{class:'analysis-bar-track'},known?h('div',{class:'analysis-bar-segments'},barSegment('analysis-actual',100*v.actualMinutes/max),barSegment('analysis-estimate',100*v.estimatedMinutes/max)):h('span',{class:'hint'},'—')),h('span',{},known?minutes(v.actualMinutes+v.estimatedMinutes):'—'));
 }));
}
function safeChart(title,draw,ctx){
 const chart=chartCard({title,render:host=>host.replaceChildren(draw())});
 // Core privacy/lock/pagehide closes enlarged charts (top-layer dialogs)
 // as well as clearing the plot. Re-render or re-enter to open again.
 const signal=ctx.getExternalRequestSignal();
 if(signal.aborted)chart.setPrivate(true);
 else {
  const close=()=>{chart.setPrivate(true);observer.disconnect();signal.removeEventListener('abort',close);};
  const observer=new MutationObserver(()=>{if(!chart.element.isConnected)close();});
  signal.addEventListener('abort',close,{once:true});
  observer.observe(document.body,{childList:true,subtree:true});
 }
 return chart.element;
}
function breakdown(title,group,note){
 return card(title,h('p',{class:'hint'},note),group.length?table(['Groep','Kijkmomenten','Werkelijk','Geschat','Duur onbekend'],group.map(g=>[g.label,fmt(g.watchCount),g.actualCount?minutes(g.actualMinutes):'—',g.estimatedCount?minutes(g.estimatedMinutes):'—',fmt(g.unknownDurationCount)])):emptyState('Geen geregistreerde kijkmomenten','Geen toewijsbare observaties in deze periode.'));
}
function content(report,ctx){
 if(!report.totals)return [card('Analyse niet beschikbaar',h('p',{role:'alert'},'De historische projectie kan niet worden bevestigd. Er worden geen statistieken berekend.'))];
 const t=report.totals,known=t.actualCount+t.estimatedCount;
 const backlog=report.months.map(m=>{const b=m.backlog;return [monthLabel(m),b.byType?fmt(b.byType.movie.backlog):'Onbekend',b.byType?fmt(b.byType.series.backlog):'Onbekend',b.counts?fmt(b.counts.inProgress):'Onbekend',b.counts?fmt(b.total):'Onbekend',b.coverage==='known'?'Geregistreerde stand':reason[b.reason]??'Onbekend'];});
 return [
  h('p',{class:'hint',id:'analysis-coverage'},'Periode '+report.from+' t/m '+report.to+' · '+report.zone+'. Kijkcijfers zijn uitsluitend geregistreerde, gecorrigeerde observaties; geen garantie op volledige kijkhistorie. * Lopende maand: stand op meetmoment.'),
  t.watchCount===0?emptyState('Nog geen analysegegevens','Geen toewijsbare kijkmomenten in deze periode. Historische standen kunnen wel beschikbaar zijn.'):null,
  h('div',{class:'media-summary-grid'},stat('Filmregistraties',fmt(t.filmWatches),'Herhaalde kijkbeurten tellen afzonderlijk'),stat('Afleveringsregistraties',fmt(t.episodeWatches),'Geen unieke afleveringtelling'),stat('Werkelijke kijktijd',t.actualCount?minutes(t.actualMinutes):'—',fmt(t.actualCount)+' met werkelijke duur'),stat('Geschatte kijktijd',t.estimatedCount?minutes(t.estimatedMinutes):'—',fmt(t.estimatedCount)+' met geschatte duur')),
  card('Dekking kijkregistraties',h('p',{id:'analysis-known-duration'},fmt(known)+' van '+fmt(t.watchCount)+' toegewezen kijkmomenten met bekende duur.'),h('p',{},fmt(t.unknownDurationCount)+' in periode met onbekende duur; '+fmt(t.excludedConflictCount)+' betwiste registraties in periode uitgesloten.'),h('p',{class:'hint'},fmt(t.unknownDateCount)+' zonder datum en '+fmt(t.ambiguousDateCount)+' met afwijkende dagtijdzone in de gehele kluis. Niet toegewezen aan een jaar.')),
  safeChart('Backlog in de tijd',()=>h('div',{class:'stack'},h('p',{class:'hint'},'Films (cirkel) en series (vierkant), alleen status Backlog. ? = onbekend, geen interpolatie.'),backlogPlot(report)),ctx),
  card('Historische standen',h('p',{class:'hint'},'Maandeinde in gekozen tijdzone op basis van registratietijd, niet kijkdatum. Actieve titels per UUID; onbekende standen zijn geen nul. Totaal omvat alle niet-verwijderde statussen.'),table(['Maand','Films backlog','Series backlog','Bezig','Totaal','Dekking'],backlog)),
  safeChart('Kijktijd per maand',()=>h('div',{class:'stack'},h('p',{class:'hint'},'Volle balk = werkelijk; gearceerd = geschat. — = geen bekende duur. Niet geregistreerde tijd is onbekend.'),viewingPlot(report)),ctx),
  card('Kijkmomenten per maand',table(['Maand','Films','Afleveringen','Werkelijk','Geschat','Duur onbekend'],report.months.map(m=>{const v=m.viewing;return [monthLabel(m),fmt(v.filmWatches),fmt(v.episodeWatches),v.actualCount?minutes(v.actualMinutes):'—',v.estimatedCount?minutes(v.estimatedMinutes):'—',fmt(v.unknownDurationCount)];}))),
  breakdown('Werkelijk gebruikte kijkdiensten',report.groups.services,'Handmatig geregistreerde dienst, inclusief archief en onbekend; geen actuele beschikbaarheid.'),
  breakdown('Genres',report.groups.genres,'Huidige handmatige genre-indeling van bekeken titels. Meerdere genres per titel: aantallen zijn niet optelbaar. Geen historische genreclaim.'),
  breakdown('Series',report.groups.series,'Afleveringsregistraties, inclusief herhaalde kijkmomenten.'),
  breakdown('Seizoenen',report.groups.seasons,'Huidige cataloguslabels; ook gearchiveerde afleveringen behouden hun kijkregistraties.'),
  breakdown('Kijkrondes',report.groups.cycles,'Stabiele ronde-identiteit met herkenbare UUID-suffix; geen samenvoeging van rondes.'),
  card('Huidige titelbeoordelingen',h('p',{class:'hint'},'Actuele titelratings van niet-verwijderde titels, niet een historische jaarrating. Rondescores apart in vervolg.'),h('p',{},fmt(report.ratings.ratedCount)+' beoordeeld · '+fmt(report.ratings.unratedCount)+' onbeoordeeld · Gemiddeld: '+(report.ratings.average===null?'Onbekend':report.ratings.average.toLocaleString('nl-NL',{maximumFractionDigits:2}))),table(['Score','Titels'],report.ratings.distribution.filter(x=>x.count).map(x=>[fmt(x.score),fmt(x.count)])))
 ];
}
export function renderAnalysis(root,ctx){
 const now=new Date().toISOString(),currentYear=Number(analysisDay(Date.parse(now),zone).slice(0,4));
 const previous=root.querySelector('#analysis-year')?.value;
 const input=h('input',{id:'analysis-year',type:'number',min:1,max:currentYear,required:true,step:1,value:previous??currentYear});
 const result=h('div',{id:'analysis-results',class:'stack'}),error=h('p',{role:'alert',class:'form-error',hidden:true});
 function render(){
  error.hidden=true;
  try{const report=analyzeYear(ctx.data,{year:Number(input.value),zone,asOf:now});result.replaceChildren(...content(report,ctx).filter(Boolean));}
  catch{result.replaceChildren();error.textContent='Analyse niet beschikbaar voor dit jaar. Controleer de invoer.';error.hidden=false;}
 }
 const form=h('form',{id:'analysis-controls',class:'stack'},h('label',{class:'field'},h('span',{},'Analysejaar'),input),h('p',{class:'hint'},'Tijdzone: '+zone+' · Jaarselectie wordt niet opgeslagen.'),h('button',{type:'submit',class:'btn btn-primary'},'Toon analyse'),error);
 form.addEventListener('submit',e=>{e.preventDefault();render();});
 root.replaceChildren(card('Analyse',form),result);render();
}
