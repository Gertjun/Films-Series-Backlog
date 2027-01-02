# Films & Series Backlog

## Actuele stand

2 januari 2027 · gepeild op GitHub. Dit blok gaat vóór de oudere standen hieronder.

| Onderdeel | Stand |
| --- | --- |
| Ontwikkelversie | 0.46.0 op `feature/phase-0-design`, commit `6262bdff9580c2aa5b48349080587aadf4902ebe` ([PR #14](https://github.com/Gertjun/Films-Series-Backlog/pull/14)) |
| Core | [v1.13.0](docs/phase-8/core-1130.md), tevens de laatste officiële release |
| Sinds 29 december | geen nieuwe commits, PR's, issues of reacties in deze repository |
| Tests | [CI op deze commit](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/52494499642) groen: 270 van 270 Node-tests, de browserproeven en de D18-meting (21 van 21 doelen gehaald) |
| WP8.3 | open: zeven scenario's vragen nog beoordeling, omdat de oude vergelijkingsversie daar de tijdslimiet niet haalt. [Issue #6](https://github.com/Gertjun/Films-Series-Backlog/issues/6) is ook open |
| Echte apparaten | geen uitslagen uit de [testlijst](docs/phase-8/device-test-checklist.md), die nog voor 0.41.2 is geschreven. Wel zag Geert met 0.44.0 [echte TMDB-afbeeldingen](https://github.com/Gertjun/Films-Series-Backlog/pull/11#issuecomment-8180339225) |
| Gebruik | 0.46.0 staat op de [testsite](https://gertjun.github.io/Films-Series-Backlog-Test/kandidaat/). `main` is nog de eerste commit; ingebruikname is niet goedgekeurd |
| Prioriteit | laagste van alle apps, volgens [Core-besluit D49](https://github.com/Gertjun/PWA-Core/blob/85fe81178b4fb6e3f618563a5a1cb1eb17ba21d0/DECISIONS.md) van 29 december. Dat staat op een branch en nog niet op `main` van PWA-Core |

Vóór ingebruikname vraagt D49 voor Films geslaagde proeven op iPhone, iPad en Windows: back-up en herstel, offline herstart en synchronisatie met een aparte testomgeving. Samenvoegen en ingebruikname vragen elk een apart akkoord van Geert.

## Eerdere standen

29 december 2026 · Kandidaat 0.46.0 vernieuwt [Terugblik](docs/phase-8/screens.md#terugblik-0460): het jaar in één oogopslag, daaronder de maanden met omslagen. Niet gepubliceerd.

29 december 2026 · [Films 0.45.1 en Core v1.13.0](docs/phase-8/core-1130.md): minder herhaalde controles bij het synchroniseren en de wachtwoordreparatie uit v1.12.3. WP8.3 blijft open. Niet gepubliceerd; samenvoegen en ingebruikname vragen elk een akkoord.

28 december 2026 · Kandidaat 0.45.0 geeft de [pagina van een film of serie](docs/phase-8/screens.md#de-pagina-van-een-titel-0450) een grote omslag, één duidelijke knop en ingeklapte seizoenen. Niet gepubliceerd.

28 december 2026 · Kandidaat 0.44.0 maakt met een eigen token [verbinding met TMDB](docs/phase-5.md) voor afbeeldingen en gegevens, alleen in het werkgeheugen. Niet gepubliceerd en nog niet met een echt token getest.

28 december 2026 · Kandidaat 0.43.0 vervangt de lange lijsten door [schermen met omslagen](docs/phase-8/screens.md): Start, Films en Series. De app tekent de omslagen zelf; echte afbeeldingen van TMDB volgen in een eigen PR. Niet gepubliceerd.

28 december 2026 · Kandidaat 0.42.0 voegt de [TMDB-schermen met verzonnen gegevens](docs/phase-5.md) toe, zonder verbinding met TMDB. Niet gepubliceerd; de D17-poorten blijven gesloten.

28 december 2026 · [Films 0.41.2 en Core v1.12.2](docs/phase-8/core-122.md) vervangt de eerdere kandidaat. IndexedDB behoudt geplande synchronisatie na geweigerde invoer en na een bevestigde appinstelling. De eigen instellingenschermen van Core en opslaan tijdens vensterwissel blijven uitzonderingen. WP8.3 open, geen ingebruikname. Eerdere standen hieronder zijn historisch.

> **Stand 25 december 2026:** kandidaat v0.41.1 op [Core v1.12.1](https://github.com/Gertjun/PWA-Core/releases/tag/v1.12.1) met de kluis in IndexedDB. Opslag, overzetten, back-up en synchronisatie zijn getest met verzonnen gegevens. De [herbeoordeling](https://github.com/Gertjun/PWA-Core/pull/95#issuecomment-8076272803) samen met Core gaf GO. v0.41.1 herstelt daarna het verdwijnende importvoorbeeld (D22); dat deel is door een andere sessie beoordeeld met [GO in PR #3](https://github.com/Gertjun/Films-Series-Backlog/pull/3). Nog niet in gebruik nemen: dat vraagt apart akkoord van Geert. iPhone, iPad, Safari, Windows, echte passkeys en echt GitHub zijn niet getest. De tekst hieronder over v0.40.0 en Core v1.10.0 is de eerdere stand.

Persoonlijke versleutelde film- en seriebibliotheek. Nederlandse, frameworkloze PWA op officiële Core v1.10.0. Ontwikkelkandidaat v0.40.0 is ongepubliceerd. Nieuwe app-eigen runtimekandidaat v0.40.0: uitsluitend audit-lokaal bewezen volledige lineaire ouderketens, oorspronkelijke DAG-fallback, volledige structurele validatie en bestaande causale checks behouden. Geen hergebruik tussen audits/revisies. Echte Node 22.16.0 gerichte moduleproeven 4/4 (3.072 graafconfiguraties; 110.592 precedes- en 98.304 maxima-vergelijkingen in de exhaustieve matrix). Exacte nieuwe integratieproeven in geïsoleerde bronbundel 4/4 op basis en kandidaat; eerdere afzonderlijke volledige audit-/vaultvalidator-differentiaalcontrole 35/35 gelijk. Geen volledige lokale checkout/Node-suite/Chromium of integrale performanceacceptatie; verplichte exacte kandidaat-CI open. Zie fase-8-dossier.

Laatste onafhankelijke Films-meting vóór deze kandidaat: [CI #63](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48276766894), head f4429fb71461b95ce0fd697022c4dfab976eb023, job 148208456494 success (239/239 Node en beide Chromium-proeven), job 148208457003 failure. 18/21 volledig, 13 gepaarde digests gelijk; normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Kleine unlock 182,40 → 166,68 ms (−8,62%); eerdere regressie niet gereproduceerd, geen causale verklaring. Geen medianen voor onvoltooide scenario's.

Historisch bewijs (eerdere kandidaten):

v0.39.0 op `a1dbb03732c3fa1ea6bb9c73d85cf025e8c0d009`, tree `dacb43cb3bf95a2a4f0c653fe6b7bf3cbeb7b4db`: [CI #61](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47626834815) bevestigt 239/239 Node en beide Chromium-proeven. De schaaljob is rood met 19/21 volledige scenario’s, 13 gelijke gepaarde digests en geen gepaarde regressie boven 10%. Normale mock-sync: 3/3 volledige samples, mediaan 9,85 s operatietijd. Grote unlock: 2/3 en grote mock-sync: 0/3 binnen de bestaande procesgrens van 45 s. WP8.3 blijft technisch en formeel open.

Hercontrole 9 december: [CI #62](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48273872294) op docs-head `25d42f866a1df9ba15127292a537ac49eeaa0a76` bevestigt 239/239 Node en beide Chromium-proeven; performance rood, 18/21 volledige scenario’s, 13 gelijke gepaarde digests, 5 kandidaat-only, kleine unlock +39,82% (review open), normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Runtime v0.39.0 ongewijzigd; geen causale regressieclaim tussen runners. Zie fase-8-dossier.

WP8.3 staat technisch en formeel open. Fase 8 staat op 75% en het programma op 37/48 werkpakketten en 78,5% gewogen, zowel technisch als formeel. Fase 5 blijft open met gesloten live providerpoort. De overige faseacceptaties staan in de roadmap. Gebruik synthetische gegevens tot releaseacceptatie.

[Ontwerp](docs/phase-0/README.md) · [Roadmap](ROADMAP.md) · [Besluiten](DECISIONS.md) · [Voortgang](docs/phase-0/PROGRESS.md) · [Fase 1](docs/phase-1.md) · [Fase 2](docs/phase-2.md) · [Fase 3](docs/phase-3.md) · [Fase 4](docs/phase-4.md) · [Fase 5](docs/phase-5.md) · [Fase 6](docs/phase-6.md) · [Fase 7](docs/phase-7.md) · [Fase 8](docs/phase-8.md) · [Privacy](docs/phase-2-privacy.md)
App-id/prefix films-series-backlog, SyncData-pad films-series-backlog/vault.json, scope relatief. Core lokaal vastgepind; geen Core-bestanden wijzigen. Zie AGENTS.md voor tests.

## Actuele D18-status

D18 geaccepteerd op 9 december 2026 ([besluit](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7557430265)). Nieuwe test-only benchmarkkandidaat met 45/120/300 s workerwatchdogs en afzonderlijke operatiedoelen, dezelfde oorspronkelijke datasets, baseline v0.27.0, drie samples, integriteitschecks en 3072 MiB heap; performancejobbudget 60 min wegens maximaal 53,5 min totale workerwatchdogs. Volledige onafhankelijke kandidaat-CI open. Runtime/cache v0.40.0, Core v1.10.0 ongewijzigd. Laatste runtime-CI 48327735335: functioneel 247/247 + beide Chromium groen, schaal 18/21, 13 gelijke gepaarde digests, kleine unlock +17,60% review-open; historisch 45s-resultaat blijft FAIL. WP8.3, D33, remote multipart en fysieke capaciteit afzonderlijk open. [D18-contract](docs/phase-8/performance-policy.md). Eerdere kandidaatbewijsregels hierboven zijn historisch.
