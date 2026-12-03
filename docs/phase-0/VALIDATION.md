# Teststrategie en risico's
Modulair unit (voortgang, status, projecties, tijd), domeincontract (identiteit, relaties, schema), historie (causaliteit, permutaties, dubbele IDs, conflict/gat, correctie), Core-integratie (alle write/import/restore/clean/dirty/force/lock/deletion-routes), provider (mock 429, fout, offline, late response, privacy), browser (CRUD, zoeken, focus, toegankelijkheid, update/offline), performance en platform. Geen productiegegevens/API-sleutels/live provider in CI. Bundel wijzigingen, doc-only geen bewuste nieuwe workflow; geërfde PR-trigger in fase 1 verbeteren. Volledige onafhankelijke CI bij release. Pin/precache controleren. T0 bron/pin, T1 unit/contract, T2 browser, T3 upgrade/offline, T4 synthetische multi-client/herstel; T5 fysieke iPhone/iPad Safari/PWA, Windows Chrome/Edge; T6 echt deploymentbewijs. Labels hier concept; uitwerken per fase. Synthetische tests zijn geen native passkey/live-sync-bewijs.
Performance: klein 100 titels/500 episodes/2k events; normaal 1k/10k/30k; groot 5k/50k/150k. Meet unlock, filter, reconstructie, sync, encrypted bytes, geheugen, herhaalde metingen/spreiding; >10% regressie review conform eerder programma, geen capaciteitgarantie. Browserquota/GitHub bestandsgrootte expliciet bewijzen; geen encryptie uitzetten. Toegankelijkheid 320 CSS px, 200%, toetsenbord/focus, touch, thema's en contrast.
| Risico | Prioriteit | Maatregel |
|---|---|---|
| R01 Historie onbetrouwbaar | zeer hoog | event/checkpoint-poort |
| R02 Restore verlies | zeer hoog | WP2.6 Core-contract |
| R03 Offline conflict | hoog | causaliteit en resolutie |
| R04 Payloadgroei | hoog | omvang- en quotatests |
| R05 Onjuiste metadata | middel | bron en override |
| R06 Tokenlek | hoog | BYOK en privacy |
| R07 Licentie | hoog | WP5.1 gate |
| R08 API-wijziging | middel | adapter/fallback |
| R09 Dubbele kijkbeurt | hoog | idempotentie/ambiguïteit |
| R10 Lopende series | middel | bekende verschenen noemer |
| R11 PWA-vermenging | hoog | identiteit/scope/validator |
| R12 Scope | middel | fasepoorten |
| R13 Private CI-minuten | middel | bundelen |
| R14 Metadatacache privacy | hoog | geen lock/privacy requests |
Risico's blijven open totdat bewijs en acceptatie geregistreerd zijn.