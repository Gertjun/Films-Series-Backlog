# Nulmeting – 3 december 2026
| Repo | main | Zichtbaarheid | Pages | CI |
|---|---|---|---|---|
| Films-Series-Backlog | a9079e7b975f20f3c7ec24f7ace99c672a64d089 | private | uit | [groen](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47219782846) |
| Project-Tracker | 724f33c1b86cb7b7172a4739c395bb639ec769a4 | private | uit | [groen](https://github.com/Gertjun/Project-Tracker/actions/runs/47219886475) |
| Chemical-Engineering-Toolbox | e01c5e2377e1242733ad58a8d892a564b5b7ad14 | private | uit | [groen](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47219966862) |
| PWA-Template | c6d93cad24d894a5bc231c58e0b11c262bac7922 | public | uit | niet opnieuw uitgevoerd |
| PWA-Core | 1a0d7a17545c956645488300593cf38fe5221047 | public | aan | niet opnieuw uitgevoerd |
| Games-Backlog | 0609437d8f52fd6a06bb222e5892480b2265dd93 | public | aan | niet opnieuw uitgevoerd |

Alle drie nieuwe repos hebben identieke blobpaden en SHA's als Template. Alle vijf gecontroleerde ontvangende repos: 21/21 Core-blobs en manifest identiek aan releasecommit 3cddf39ff1e145e9b6134449ab55f199d6a1c259 (v1.6.0), lock manifestSHA256 5205b2f36bb260bb325ce8b7cbef102f75970954fccb4fea7c1c850a859fc7f8. Core-main is niet de pin. CI-bewijs is alleen template, geen app-validatie. Geen fysieke PASS afleiden.

## Referenties en lessen
- [Core eindacceptatievoorstel](https://github.com/Gertjun/PWA-Core/blob/1a0d7a17545c956645488300593cf38fe5221047/docs/improvement-program/DEFINITIEF-ACCEPTATIEVOORSTEL.md): D1-D5 en T0-T4, fysieke T5 onderscheiden van technische validatie, WP6.10 uitgesteld.
- [Core-contracten](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/docs/CONTRACTS.md) en [EA-06](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/docs/APP-PAYLOAD-VALIDATION.md): appvalidator op alle schrijf-/import-/restore-/syncroutes; geen Core-fork.
- [Template ontwikkelstandaard](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/docs/ONTWIKKELSTANDAARD.md): lokale pin, offline, modulair, CSP, geen CDN-runtime.
- [Games architectuur](https://github.com/Gertjun/Games-Backlog/blob/0609437d8f52fd6a06bb222e5892480b2265dd93/ARCHITECTUUR.md), [fase 6](https://github.com/Gertjun/Games-Backlog/blob/0609437d8f52fd6a06bb222e5892480b2265dd93/docs/PWA-FASE-6.md), [WP6.10](https://github.com/Gertjun/Games-Backlog/blob/0609437d8f52fd6a06bb222e5892480b2265dd93/docs/WP6.10-HISTORIE-ONTWERP.md): immutable events, checkpoints, causaliteit, geen terugberekende fictieve historie; lijst/poster, facets, details, duplicaatwaarschuwing en analyse als referentie.
- Geërfde config gebruikt mijn-app en demopad; vóór gebruik uniek maken. Geërfde CI bevat branchspecifieke oude Template-upgrade/performance-stappen; fase 1 aanpassen. Bestaande docs deels historische status; releasepin en werkelijke code leidend.