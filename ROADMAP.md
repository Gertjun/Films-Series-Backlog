# Roadmap

2 januari 2027 · [Actuele stand](README.md#actuele-stand): ontwikkelversie 0.46.0 met Core v1.13.0 en de vernieuwde [Terugblik](docs/phase-8/screens.md#terugblik-0460). De D18-meting haalt 21 van 21 doelen; zeven scenario's vragen nog beoordeling, dus WP8.3 blijft open. Niet in gebruik genomen.

29 december 2026 · [Films 0.45.1 en Core v1.13.0](docs/phase-8/core-1130.md): minder herhaalde controles bij het synchroniseren en de wachtwoordreparatie uit v1.12.3. WP8.3 blijft open. Niet gepubliceerd; samenvoegen en ingebruikname vragen elk een akkoord.

28 december 2026 · [Films 0.41.2 en Core v1.12.2](docs/phase-8/core-122.md) vervangt de eerdere kandidaat. IndexedDB behoudt geplande synchronisatie na geweigerde invoer en na een bevestigde appinstelling. De eigen instellingenschermen van Core en opslaan tijdens vensterwissel blijven uitzonderingen. WP8.3 open, geen ingebruikname. Eerdere standen hieronder zijn historisch.

Het gezaghebbende [ontwikkelprogramma](docs/phase-0/DEVELOPMENT-PLAN.md) bevat 48 werkpakketten, fasegewichten en acceptatiepoorten. [Voortgang](docs/phase-0/PROGRESS.md). Fase 2 is de harde historie- en herstelpoort vóór domeinfunctionaliteit. Geen publicatie zonder akkoord.

Fase 0–4 formeel geaccepteerd; fase 5 D17 geaccepteerd, synthetische adapter 0.20.0 geaccepteerd; 0.21.0 Core 1.10.0-integratie geaccepteerd; 0.22.0 handmatige kijkdiensten geaccepteerd; 0.23.0 fictieve metadataweergave geaccepteerd; fase 5 formeel open, licentieafhankelijk werk tijdelijk uitgesteld; live providerpoort gesloten. [Fase-5-contract, licentie- en Core-poort](docs/phase-5.md).

Fase 6 parallel geautoriseerd. [Analysecontract en acceptatiematrix](docs/phase-6.md). 0.24.0/WP6.1 geaccepteerd; 0.25.0 fase 6 formeel geaccepteerd; fysieke/schaalproeven open. Fase 7 parallel geautoriseerd. [Portabiliteitscontract](docs/phase-7.md); 0.26.0 WP7.1 en JSON-deel WP7.3 geaccepteerd; 0.27.0 fase 7 formeel geaccepteerd.

Fase 8 parallel geautoriseerd. WP8.1, WP8.2 en WP8.4 formeel geaccepteerd binnen synthetische scope. WP8.3 open. v0.39.0 op `a1dbb03732c3fa1ea6bb9c73d85cf025e8c0d009`, tree `dacb43cb3bf95a2a4f0c653fe6b7bf3cbeb7b4db`: [CI #61](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47626834815) bevestigt 239/239 Node en beide Chromium-proeven. De schaaljob is rood met 19/21 volledige scenario’s, 13 gelijke gepaarde digests en geen gepaarde regressie boven 10%. Normale mock-sync: 3/3 volledige samples, mediaan 9,85 s operatietijd. Grote unlock: 2/3 en grote mock-sync: 0/3 binnen de bestaande procesgrens van 45 s. WP8.3 blijft technisch en formeel open.

Hercontrole 9 december: [CI #62](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48273872294) op docs-head `25d42f866a1df9ba15127292a537ac49eeaa0a76` bevestigt 239/239 Node en beide Chromium-proeven; performance rood, 18/21 volledige scenario’s, 13 gelijke gepaarde digests, 5 kandidaat-only, kleine unlock +39,82% (review open), normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Runtime v0.39.0 ongewijzigd; geen causale regressieclaim tussen runners. Zie fase-8-dossier.

[WP8.3-dossier](docs/phase-8.md) en [D33-integratievoorbereiding](docs/phase-8/d33-integration.md). Officiële D33-release, lokale capaciteit, grote remote payload en fysieke platformproeven zijn afzonderlijke poorten. [Core #84](https://github.com/Gertjun/PWA-Core/pull/84) staat op ontwerpbeoordeling. Fase 9 wacht op formele vrijgave.

## Actuele WP8.3-kandidaat 0.40.0

Nieuwe app-eigen runtimekandidaat v0.40.0: uitsluitend audit-lokaal bewezen volledige lineaire ouderketens, oorspronkelijke DAG-fallback, volledige structurele validatie en bestaande causale checks behouden. Geen hergebruik tussen audits/revisies. Echte Node 22.16.0 gerichte moduleproeven 4/4 (3.072 graafconfiguraties; 110.592 precedes- en 98.304 maxima-vergelijkingen in de exhaustieve matrix). Exacte nieuwe integratieproeven in geïsoleerde bronbundel 4/4 op basis en kandidaat; eerdere afzonderlijke volledige audit-/vaultvalidator-differentiaalcontrole 35/35 gelijk. Geen volledige lokale checkout/Node-suite/Chromium of integrale performanceacceptatie; verplichte exacte kandidaat-CI open. Zie fase-8-dossier.

Laatste onafhankelijke Films-meting vóór deze kandidaat: [CI #63](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48276766894), head f4429fb71461b95ce0fd697022c4dfab976eb023, job 148208456494 success (239/239 Node en beide Chromium-proeven), job 148208457003 failure. 18/21 volledig, 13 gepaarde digests gelijk; normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Kleine unlock 182,40 → 166,68 ms (−8,62%); eerdere regressie niet gereproduceerd, geen causale verklaring. Geen medianen voor onvoltooide scenario's.

WP8.3 en fase 5 blijven open; fase 8 75%, totaal 37/48 (77,1% ongewogen, 78,5% gewogen) technisch en formeel. Alle overige acceptaties behouden. Geen fase 9, D33-activering, multipart, live provider, merge, release of publicatie.

## WP8.3 — D18 geaccepteerd

D18 geaccepteerd op 9 december 2026 ([besluit](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7557430265)). Nieuwe test-only benchmarkkandidaat met 45/120/300 s workerwatchdogs en afzonderlijke operatiedoelen, dezelfde oorspronkelijke datasets, baseline v0.27.0, drie samples, integriteitschecks en 3072 MiB heap; performancejobbudget 60 min wegens maximaal 53,5 min totale workerwatchdogs. Volledige onafhankelijke kandidaat-CI open. Runtime/cache v0.40.0, Core v1.10.0 ongewijzigd. Laatste runtime-CI 48327735335: functioneel 247/247 + beide Chromium groen, schaal 18/21, 13 gelijke gepaarde digests, kleine unlock +17,60% review-open; historisch 45s-resultaat blijft FAIL. WP8.3, D33, remote multipart en fysieke capaciteit afzonderlijk open. [D18-contract](docs/phase-8/performance-policy.md). Fase 8 75%, totaal 37/48 en 78,5% gewogen technisch/formeel. Geen fase 9, release of merge.

## Kluis in IndexedDB (D19)

- v0.41.2 op Core v1.12.2 staat klaar. Opslag, overzetten, back-up en synchronisatie zijn getest met verzonnen gegevens; echte apparaten, passkeys en GitHub niet.
- Scherm en invoer blijven bij een vensterwissel: opgelost sinds Core v1.12.1, ook in v1.12.2. Voor ingebruikname nog nodig: akkoord van Geert voor merge en voor gebruik, en vooraf een versleutelde back-up.
- De vaste volgorde in de kluis (D20) maakt de historiecontrole trager bij grote kluizen die nog nooit zijn samengevoegd. Een snelle route die niet van de volgorde afhangt, is mogelijk; nog niet gebouwd.
