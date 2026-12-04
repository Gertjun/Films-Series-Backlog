# Fase 8 – UX en optimalisatie
Fase 7 formeel geaccepteerd op 68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429, [CI #41](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47350504810), 219/219 Node en beide Chromiumstappen. Fase 8 parallel geautoriseerd. Fase 5 blijft formeel open, TMDB-licentiepoort gesloten; geen wijziging veiligheid/historie/acceptatie. Core 1.10.0 immutable pin. Fase 9 niet gestart.

## Inventarisatie en eerste UX-bundel 0.28.0
Bronnen: [ontwikkelprogramma](phase-0/DEVELOPMENT-PLAN.md), [validatie](phase-0/VALIDATION.md), [Core-contracten op gepinde commit](https://github.com/Gertjun/PWA-Core/blob/2134cc632d3e8c7f7ada8794d785607040f49c05/docs/CONTRACTS.md), [Template-ontwikkelstandaard](https://github.com/Gertjun/PWA-Template/blob/main/docs/ONTWIKKELSTANDAARD.md). Core contractdocument vermeldt oudere portfoliostatus; werkelijke runtimepin leidend. Geen afzonderlijk phase-0/UX.md aanwezig; functioneel ontwerp en validatie vormen de UX-baseline.

| Bevinding | Uitwerking |
|---|---|
| Titel openen onderaan lange bibliotheek zonder focus | Expliciete focus op detailkop (tabindex -1); sluiten terug naar exacte resultaatrij of zoekveld. Dashboard/geschiedenis openen via UUID met focus. Geen automatische focusverplaatsing bij gewone rerender. |
| Scroll series niet behouden | Scrollpositie beide lijsten in bestaande DOM-state; geen persistente persoonlijke UI-state. |
| Smalle filters/velden, bestandsinput en lange tekst | App-eigen CSS min/max inline-size, ombreken, éénkoloms filters/velden <=480px, 44px min hoogte primaire knoppen en details summary, focus outline; behoud Core-theme tokens. |
| Tabelscroll en lijstscroll zonder benoemde toetsenbordregio | Benoemde region/tabindex 0 voor film/serieresultaten en analyse/CSV/JSON-tabellen. Favoriet/rating met tekstlabels; bestaande datawaarden ongewijzigd. |
| Instellingen verbergt app-root zonder te verwijderen | JSON/CSV/fictief metadata-voorbeeld ruimen zichzelf op bij bestaand Core settings:open event; behoud bestaande abort/lock/navigatie/timeout. Geen wijzigingen in generieke Core-sessiecode. |
| Twee verschillende leesbare JSON-exports | App-owned index.html tekst en knoplabel technische Core-export; persoonlijke JSON/CSV-route vermeldt verschil en mogelijke syncadministratie. Geen verandering Core-exportformaat en geen impliciete compatibiliteit. |

[Ontwerpillustratie](phase-8/responsive.svg) is geen screenshot. Browserproef met bestaande versleutelde synthetische fixture: keyboard Enter titel/detailfocus/terugfocus film en serie, vijf CSS-widths 320/390/640/768/1280, geen documentbrede horizontale overflow op vier appschermen, primaire rijhoogte >=44, benoemde tabelregio, wissen beide importvoorbeelden bij instellingen, onderscheid exportlabels, contrast primaire/muted kaarttekst tegen oppervlak in zes expliciete Core-thema's (>=4,5:1), geen kluis/device/netwerkmutatie door deze UX-routes. 640 CSS-px is een reflowbenadering van 1280 bij 200% zoom, geen fysieke browserzoomproef. Geen volledige WCAG-conformiteitsclaim; systeemthema, keyboard bij alle formulieren, focus na mutaties, grafieken, native touch/zoom, screenreader en grotere datasets nog te onderzoeken. Geen Core-, data-, historie- of CSP-wijziging. Bestaande volledige CI inclusief upgrade/downgrade vereist.

## Werkpakketten
| WP | Eerste kandidaat | Resterend |
|---|---|---|
| WP8.1 | Responsive layout en keyboard/focus voor kernroutes, synthetische regressies | CI, verdere formulier-/screenreader- en fysieke platformcontrole |
| WP8.2 | Expliciete thema's, contrast steekproef, instellingen-preview wissen | Integrale contrast/privacyproef incl. systeem, CSV lock/timer en privacygrens |
| WP8.3 | Nulmeting ontworpen | Reproduceerbare klein/normaal/groot benchmark (100/500/2k, 1k/10k/30k, 5k/50k/150k titels/episodes/events), filter, historische analyse, unlock/sync, encrypted bytes, geheugen en quota. Vergelijk met 0.27.0, >10% regressie beoordelen; geen posterfetch zolang licentiepoort gesloten. |
| WP8.4 | Detailnavigatie en exportduiding | Integrale gebruiksflow, feedback, verdere regressie/acceptatie |
Geen fase-eindacceptatie vóór reproduceerbare prestaties en volledige relevante onafhankelijke validatie. Fysieke platformacceptatie blijft afzonderlijke fase-9-poort. Geen merge, tag/publicatie of SyncData.

CI #42 (47352510933) op 0a40cfe79ff0e8190f6898d418305ee0ed82c2ec: 219/219 Node, syntax/pin/precache groen; nieuwe keyboardbrowserproef rood bij detailopening na zoekveld. Oorzaak in code: query input rendert live, query change bij blur vervangt opnieuw alle resultaatrijen en kan focus verliezen. Query alleen op input, overige filters op change; expliciete focusassertie vóór Enter voor film én serie. Geen testversoepeling, nieuwe CI vereist.
