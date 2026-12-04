import { h } from './core/dom.js';
import { card, emptyState } from './core/ui.js';
import { APP } from './config.js';
import { renderAnalysis } from './screens/analysis.js';
import { renderMetadataPreview } from './screens/metadata-preview.js';
import { renderLibrary,captureLibraryState } from './screens/library.js';
import { SCHEMA, initialData, migrate, merge, getMutationTimestamp } from './data/foundation.js';

const themes = [['','Systeem'],['light','Licht'],['dark','Donker'],['black','Zwart'],['navy','Nachtblauw'],['soft','Zacht'],['contrast','Hoog contrast']];
const themeKey = APP.storagePrefix + ':theme';
let theme = '';
try { const stored = localStorage.getItem(themeKey); if (themes.some(([id]) => id === stored)) theme = stored; } catch { /* systeemvoorkeur */ }
function applyTheme() {
  if (theme) document.documentElement.dataset.pwaTheme = theme;
  else delete document.documentElement.dataset.pwaTheme;
}
applyTheme();
function themeControl() {
  const select = h('select', { onChange: event => {
    theme = event.target.value; applyTheme();
    try { localStorage.setItem(themeKey, theme); } catch { /* sessiekeuze */ }
  } }, themes.map(([value,label]) => h('option',{value},label)));
  select.value = theme;
  return h('label',{class:'field'},h('span',{},'Thema'),select);
}

export const app = {
  screens: [
    {id:'overview',label:'Overzicht',icon:'overview'},
    {id:'library',label:'Bibliotheek',icon:'list'},
    {id:'history',label:'Geschiedenis',icon:'history'},
    {id:'analysis',label:'Analyse',icon:'chart'},
  ],
  schemaVersion: SCHEMA, initialData, migrate, merge, getMutationTimestamp,
  render(root,ctx) {
    if (ctx.screen === 'library') { renderLibrary(root,ctx); return; }
    const libraryState=captureLibraryState(root);
    if(ctx.screen==='analysis'){renderAnalysis(root,ctx);if(libraryState)root.append(libraryState);return;}
    const texts = {
      library: ['Nog geen titels','Films en series toevoegen wordt beschikbaar na de volgende ontwikkelfasen.'],
      history: ['Nog geen kijkgeschiedenis','Kijkregistratie wordt pas na het gevalideerde gegevensmodel beschikbaar.'],
    };
    if (ctx.screen === 'overview') {
      root.replaceChildren(
        card('Films & Series Backlog', h('p',{class:'muted'},'De persoonlijke film- en seriebibliotheek is in ontwikkeling.')),
        h('div',{class:'media-summary-grid'}, ...['Films in backlog','Series in backlog','Series bezig','Kijktijd dit jaar'].map(label =>
          h('section',{class:'card card-pad media-summary'},h('h2',{class:'card-title'},label),h('p',{class:'media-summary-value'},'—'),h('p',{class:'hint'},'Nog niet beschikbaar')))),
        card('Verder kijken',emptyState('Nog geen kijkgegevens','De bibliotheek wordt in een volgende fase beschikbaar.')),
        card('Externe metadata',h('p',{class:'hint'},'TMDB is uitgeschakeld. Actuele streamingbeschikbaarheid is onbekend; je eigen kijkdiensten en kijkmomenten zijn offline beschikbaar.'),renderMetadataPreview(()=>ctx.getExternalRequestSignal())),
        card('Weergave',themeControl())
      );
    } else {
      const [title,description] = texts[ctx.screen] ?? texts.library;
      root.replaceChildren(card(null,emptyState(title,description)));
    }
    if(libraryState)root.append(libraryState);
  }
};
