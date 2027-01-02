# Fase 8 – UX en optimalisatie

2 januari 2027 · [Actuele stand](../README.md#actuele-stand): ontwikkelversie 0.46.0 met Core v1.13.0 en de vernieuwde [Terugblik](phase-8/screens.md#terugblik-0460). De D18-meting haalt 21 van 21 doelen; zeven scenario's vragen nog beoordeling, dus WP8.3 blijft open. Niet in gebruik genomen.

29 december 2026 · [Films 0.45.1 en Core v1.13.0](phase-8/core-1130.md): minder herhaalde controles bij het synchroniseren en de wachtwoordreparatie uit v1.12.3. WP8.3 blijft open. Niet gepubliceerd; samenvoegen en ingebruikname vragen elk een akkoord.

28 december 2026 · [Films 0.41.2 en Core v1.12.2](phase-8/core-122.md) vervangt de eerdere kandidaat. IndexedDB behoudt geplande synchronisatie na geweigerde invoer en bij appinstellingen. De eigen instellingenschermen van Core en opslaan tijdens vensterwissel blijven uitzonderingen. WP8.3 open, geen ingebruikname. Eerdere standen hieronder zijn historisch.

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

## 0.29.0 – prestatie- en privacytussenkandidaat
WP8.1/0.28.0 geaccepteerd op `757f1c6699a3196c332c003f56123cd350355e36`, [CI #43](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47352945870) 219/219 Node en beide Chromiumstappen, inclusief beperkingen. WP8.2–8.4 geautoriseerd; fase 5 open, licentiepoort gesloten.
- Verse Maps per merge-operatie indexeren volledige eventverzamelingen naar entity/aggregate; zelfde filters, causale maxima, conflictcriteria en eindvalidatie. Catalogusgroepering en duplicate-watch-origins voorkomen herhaalde lineaire scans; historische audit gebruikt bestaande groepsindices. Titelgebonden slice voor seriesdisplay/dashboard (geen validatiegrens, geen cache over revisies). Dashboard berekent voortgang van maximaal tien lopende titels en alle relevante toekomstige afleveringen; inhoud/sortering behouden. Facetcounts zonder overbodige sortering; zelfde selecties. Bibliotheekpagina 40, selectie/scroll/pagina in sessie-DOM; filters resetten pagina, facetcounts blijven volledig. Geen schema- of Corewijziging.
- Benchmark exact archief 0.27.0 `68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429` versus kandidaat, Node 22 dezelfde GitHub runner, afwisselende volgorde per scenario, drie gemeten samples zonder aparte warmup, vaste deterministische synthetische datasets met exacte afgesproken counts, chronologische lokale chains en echte kijkrecords, beperkte statusdiversiteit en geen conflictstorm. Audit, filter+facets, dashboard, jaaranalyse, merge met causale descendant, werkelijk versleutelde unlock (600k PBKDF2), mock GitHub GET/PUT met Core sync (geen netwerk); controle van output-hashes en inhoud geüploade envelop. 45s deadline per worker incl. setup/3 samples en geheugenlimiet 3 GiB heap; baseline timeout niet als PASS of numerieke verbetering behandelen; kandidaat timeout/fout of digestafwijking faalt job. Plain JSON/encrypted envelope bytes, peak RSS incl. fixture/setup, medianen en losse samples; >10% regressie beoordelen, geen hardware-onafhankelijke SLA. Memory storage is geen browserquota en mock sync geen GitHub-capaciteitsbewijs. Fysieke opslaggrenzen/latency en browserperformance nog open. Geen echte data of externe requests. [Fixture](../tests/performance-fixture.mjs), [worker](../tests/performance-worker.mjs), [vergelijker](../tests/performance-compare.mjs).
- Privacy: echte CSV-lock met lege app-DOM, metadata-settings purge, actuele stand bevestigen via echte UI; behoud oude events/watchrecords/devicebytes. Timerproef en systeemthema nog open. Fase 8 niet volledig geclaimd vóór resultaten, beperkingen en overige proeven. Geen fase 9, merge of publicatie.

## CI #44 – nulmeting en risicobeoordeling
[CI #44](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47355273328), head `4b7cbb3c0bea160b7b7278d134a843df5dc4b11e`, tree `a827129625e70c59fba6bfd98acabda8da7179b8`. Job 145117998058 success: 221/221 Node, beide Chromiumstappen en pin/precache. Performancejob 145117997700 failure. Exacte PR-head uit workflow API; GITHUB_SHA in workerlog is de synthetische PR-mergecommit `dece66592054c149325079017971a6e5d9f34b47`, niet de head; onderscheid registreren. 13/21 gepaarde digests identiek, 3 kandidaat voltooid terwijl baseline timeout, 5 beide timeout. Mediane milliseconden (0.27.0 / 0.29.0):

| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 114,05 / 69,69 | 790,63 / 972,86 | 3632,32 / 3685,79 |
| Filter/facets | 10,73 / 3,17 | 103,80 / 33,62 | 645,42 / 171,92 |
| Dashboard | 110,00 / 81,57 | timeout / 975,22 | timeout / 4192,30 |
| Jaaranalyse | 347,48 / 337,85 | 6444,85 / 6403,33 | timeout / timeout |
| Merge | 329,47 / 243,69 | timeout / 2851,79 | timeout / timeout |
| Unlock | 294,16 / 191,66 | 1738,19 / 1756,14 | timeout / timeout |
| Mock sync | 1678,58 / 1580,20 | timeout / timeout | timeout / timeout |

Workerdeadline 45s voor setup, 3 samples, bewijs en hashing; geen enkele-operatietijd afleiden uit timeout. Normale audit +23,0% >10% review; oorzaak nog niet bewezen. Encrypted bytes klein 2.101.052, normaal 29.994.916; groot 112.479.943 plaintext bytes, encrypted niet gemeten. Normale unlock peak RSS 841.172 KiB incl. fixture/setup, geen fysiek iPhone-geheugenbewijs. R04 capaciteit is blokkerend voor WP8.3: huidige Core 1.10.0 localStorage, centrale [D33/PT-D15 PR #83](https://github.com/Gertjun/PWA-Core/pull/83) head c5b896a92bacf75fad4f4b4150db6a4b3bb048c6 nog draft; geauthenticeerde capaciteitsproeven groen maar volledige shell/vault/lifecycle, migratie en publicatie open. Officiële actuele release 1.11.0 heeft D33 nog niet. Geen Corepinwijziging, geen eigen opslagfork. Grote remote envelop en volledige portabiliteit (JSON 16 MiB/20k records) afzonderlijke capaciteitsrisico's; geen impliciete versoepeling, geen truncatie of compactie. Beoordeling toekomstige officiële backend en eventuele transportarchitectuur vereist.

## 0.30.0 – vervolgproef
- Jaaranalyse berekent huidige/vorige observaties, stocks en activiteit na één volledige audit in een synchrone functie; private helpers, geen publiek validatie-override, geen cache over revisies. Bij ongeldigheid alle historieprojecties fail closed. TitleProjection fast path uitsluitend bij één titelorigin en exacte ononderbroken parentketen in aangeleverde eventvolgorde; bij elk ander patroon oorspronkelijke DAG-controles. Lokale timezonecache in observaties, onbekende/ambiguë data blijven onbekend. Equivalentieregistratie en omgekeerde eventvolgorde/tampertest plus volledige bestaande regressies en benchmarkmatrix; geen capaciteitsclaim.
- Afzonderlijke Chromium-context met echte versleutelde 100/500/2k fixture, film/serie 40+10 unieke UUID's, pagina/focus/filterbehoud, systeemlicht/donker contrast, virtuele klok 240s en 61s (autolock 10 minuten in uitsluitend testcontext) voor JSON/CSV expiry zonder kluismutatie. Virtuele klok geen fysieke OS-background/real-time duurtest. Nog afzonderlijke native tests.
- Afzonderlijke Chromium-context met Core factory, legacy localStorage, normale echte synthetische appfixture, geauthenticeerde poging tot setData. Verwachte quota-afwijzing, pending, vorige durable bytes/revisie en ontsleutelbaarheid gecontroleerd. Dit is karakterisering van onvermogen, geen groene capaciteitpoort. Geen echte data, geen wijziging aan SyncData of Core. Fase 8 open, fase 5 open, fase 9 niet gestart. Nieuwe CI vereist.

## CI #45 – legacy quotadiagnose en afzonderlijke vervolgproef
[CI #45](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47366832656) op head `de576646b1243ef591e65819fcc154468dc0c220`, tree `81e25345111236036fcb0999befba7060edd0f1c`: 222/222 Node, syntax/pin/precache groen; nieuwe gevulde bibliotheek, systeemcontrast (licht 17,79/5,38, donker 14,56/6,69) en virtuele importexpiry groen binnen synthetische scope. Browserjob 145158785547 rood op quotastatus; upgradeproef overgeslagen. De vijf voorafgaande asserties bevestigen afwijzing, onveranderde eerdere duurzame envelop, ontsleutelbaarheid, pending en onveranderde persistedRevision. Core 1.10.0 save() vertaalt QuotaExceededError naar Error met specifieke boodschap; getStorageStatus() test name || message en maskeert daardoor de boodschap. D33-kandidaat PR #83 combineert beide; nog geen officiële D33-release of app-integratie. Zie [diagnose](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7416254040).

Test-only vervolg: onafhankelijke asserties voor afwijzing van setData met specifieke quotafout, daaropvolgende flush met StorageWriteError en quota-cause, exacte doelrevisie, pending, eerdere duurzame revisie, ongewijzigde bytes en ontsleutelbaarheid. De generieke statusmelding is uitsluitend een expliciete karakterisering van de bekende legacyfout; correcte quotadiagnostiek en capaciteit blijven acceptatie-eisen en moeten op officiële D33 opnieuw positief bewezen worden. Geen Core-, runtime-, schema- of criteriumwijziging. Performancejob #45 nog lopend bij voorbereiding; vervolgcommit op afzonderlijke tijdelijke werkbranch zodat actieve PR-run niet geannuleerd wordt. Onafhankelijke CI voor de nieuwe kandidaat nog niet uitgevoerd; geen extra volledig WP geclaimd.

## CI #45 – complete performancevergelijking en 0.31.0
Performancejob 145158786186 failure, head de576646b1243ef591e65819fcc154468dc0c220. 13/21 gepaarde digests identiek, 4 kandidaat voltooid terwijl baseline timeout, 4 beide timeout. Mediane milliseconden 0.27.0 / 0.30.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 50,04 / 40,67 | 540,39 / 489,83 | 2627,03 / 2361,04 |
| Filter/facets | 5,91 / 2,09 | 80,03 / 20,63 | 408,84 / 103,35 |
| Dashboard | 63,87 / 47,26 | timeout / 639,45 | timeout / 2615,45 |
| Jaaranalyse | 238,83 / 66,50 | 4041,23 / 797,26 | timeout / 3930,50 |
| Merge | 194,65 / 155,53 | timeout / 1819,48 | timeout / timeout |
| Unlock | 146,36 / 122,69 | 1166,23 / 1196,29 | timeout / timeout |
| Mock sync | 1078,65 / 1308,19 | timeout / timeout | timeout / timeout |

Kleine sync +21,3% vereist onderzoek; normale unlock +2,6%. Verschillende runners/CPU-snelheid tussen #44 en #45, uitsluitend binnen één run rechtstreeks vergelijken. Encrypted bytes klein 2.101.052, normaal 29.994.916; normale unlock peak RSS 804.820 KiB inclusief setup. Grote fixture geen gemeten encrypted envelop. Vier timeouts blijven blokkerend. Geen conclusie over oorzaak van timeout zonder fasemetingen.
0.31.0: dubbele structurele controle verwijderd uit app-vaultvalidator (isFoundation is volledige legacycheck; auditHistory valideert zelf alle structuur en causaliteit). merge vergelijkt na bestaande validatie/migratie en sortering collectieomvang en recordgewijze canonical equality, geen twee volledige JSON-strings voor de gelijkheidstest. Canonieke return en reconciliatie ongewijzigd. Nieuwe regressies oude/nieuwe validatorcontracten, omgekeerde volgorde, identieke merge, eventidentiteit-tamper. Benchmark voegt vaste diagnostische stderr-fasemarkers toe, laatste vier markers bij fout/timeout; geen data, geen deadline/sample-/digestwijziging. Legacy quota-regressie uit werkbranch gebundeld. WP8.2–8.4 open; nieuwe exacte CI vereist. D33 nog niet officieel beschikbaar; geen capaciteitacceptatie of Corefork.

## CI #46 – functionele tussenacceptatie 0.31.0
Head `0aad860c6caab05fe5d69b2d925473dbd0680438`, tree `dba5eaa21b58d5a028933cd58d4e4a82aec827a2`, [CI #46](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47369971232). Job 145169902309 success: 224/224 Node, pin/precache, beide Chromiumstappen. Exacte legacy quota-uitkomst: normal 29.994.916 bytes, vooraf 2.101.052 bytes, setData Error 'De opslag op dit apparaat is vol.', flush StorageWriteError targetRevision 2 met dezelfde cause, pending true, requested 2/persisted 1, bytes/ontsleutelbaarheid intact; getStorageStatus generiek (bekende D33-beperking). Geen capaciteit- of quotadiagnoseacceptatie.
WP8.2 technisch ter acceptatie binnen synthetische scope: zes expliciete thema's primaire/gedempte contrastwaarden >=4,5:1; systeemlicht/donker idem; settings/lock/nav/expiry voor import- en metadata-preview volgens bestaande regressies; geen onbedoelde kluis/devicewijzigingen. WP8.4 technisch ter acceptatie binnen synthetische scope: film/serie/collecties/diensten, zoeken/filteren/paginering/keyboard, dashboard/analyse/geschiedenis, import/restore/meetpunt, offline en echte oude versies + fail-closed downgrade. Geen native screenreader/touch/zoom/passkey/QR/live-sync of menselijke praktijkacceptatie; fysieke poort fase 9 blijft. WP8.3 en gehele fase 8 open, geen formeel akkoord op WP8.2/8.4 verondersteld.
Performancejob 145169901695 failure. 13/21 gepaarde digests identiek, 4 kandidaat-only voltooid, 4 beide timeout. Mediane ms 0.27.0 / 0.31.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 97,13 / 68,19 | 835,90 / 747,39 | 4222,01 / 3766,75 |
| Filter/facets | 10,20 / 3,28 | 101,58 / 31,93 | 754,13 / 176,59 |
| Dashboard | 143,91 / 78,67 | timeout / 907,53 | timeout / 4754,00 |
| Jaaranalyse | 352,79 / 98,02 | 6746,51 / 1220,54 | timeout / 6834,79 |
| Merge | 332,31 / 206,92 | timeout / 2602,70 | timeout / timeout |
| Unlock | 200,01 / 198,01 | 1868,21 / 1517,32 | timeout / timeout |
| Mock sync | 2693,52 / 1425,07 | timeout / timeout | timeout / timeout |

Geen >10% gepaarde regressie in deze run. Kleine sync eerdere +21,3% niet gereproduceerd (-47,1% nu); geen causale claim tussen verschillende runners. Groot merge/unlock eerste volledige sample incl. digest voltooid, tweede niet; normaal sync eerste sample voltooid, tweede na create; groot sync timeout na create in eerste sample. Geen operationele tijd afleiden uit timeout. Normaal unlock peak RSS 830.412 KiB incl. setup. Core PR #83 draft; release 1.11.0 bevat D33 niet. R04, grote remote envelop en portabiliteitsgrenzen open.

## 0.32.0 – verdere optimalisatie en gelijkwaardig benchmarkbewijs
Positieve plain-JSON-gelijkheid vermijdt canonical-allocaties voor identieke events/records. Oorspronkelijke fallback blijft voor elk niet-positief resultaat, inclusief niet-JSON en verschillende waarden. Test vergelijkt tegen oorspronkelijke canonical equality incl. sleutelvolgorde, arrayvolgorde, null, undefined, sparse, NaN, prototype, identieke fixture en descendant; alle bestaande causale/conflictproeven blijven. Benchmark gebruikt vaste referentiedigest en hergebruikt uitsluitend de zojuist berekende outputdigest per sample, behoudt audit van merge, digest van elk resultaat en ontsleutelde PUT, drie samples, volledige dataset en 45s deadline; zelfde harness voor beide zijden. Extra fasemarkers rond werkelijke operatie en bewijs. Geen nieuwe positieve capaciteitclaim. 0.32.0 CI vereist; WP8.3 open, fase 5 open, geen fase 9/merge/publicatie.

## Formele acceptatie WP8.2 en WP8.4
Opdrachtgever accepteert exact 0aad860c6caab05fe5d69b2d925473dbd0680438, tree dba5eaa21b58d5a028933cd58d4e4a82aec827a2, CI #46 47369971232 inclusief beperkingen. [Acceptatieregistratie](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7419822238). WP8.3 zelfstandig verder; criteria ongewijzigd, fase 5 en WP8.3 formeel open, geen fase 9/merge/publicatie. 37/48 technisch en formeel (78,5% gewogen); fase 8 3/4 technisch/formeel.

## CI #47 – 0.32.0
Head d5e774efd8205026040b8596f9ffc1e94e0d0443, tree 50a29a72664c2d0503682c20a07c878488cd6571, [CI #47](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47384013246). Job 145219403386 success, 225/225 Node, pin/precache, beide Chromiumstappen, legacy quota-karakterisering opnieuw groen. Performancejob 145219403750 failure. 13/21 gepaarde digests identiek, 5 kandidaat-only voltooid, 3 beide timeout. Mediane ms 0.27.0 / 0.32.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 90,44 / 45,91 | 655,76 / 544,08 | 3225,18 / 2736,22 |
| Filter/facets | 8,04 / 2,68 | 81,54 / 25,04 | 577,89 / 141,28 |
| Dashboard | 83,19 / 53,46 | timeout / 677,94 | timeout / 3068,89 |
| Jaaranalyse | 263,41 / 67,29 | 5319,55 / 944,33 | timeout / 4579,43 |
| Merge | 253,46 / 130,83 | timeout / 1564,55 | timeout / 9046,19 |
| Unlock | 152,94 / 145,83 | 1485,75 / 1145,15 | timeout / timeout |
| Mock sync | 1394,96 / 1322,95 | timeout / timeout | timeout / timeout |

Geen gepaarde regressie >10%; grote merge peak RSS 1.687.516 KiB incl. setup/bewijs; normale unlock peak RSS 689.436 KiB. Normaal sync twee samples inclusief bewijs voltooid, timeout bij derde create. Groot unlock eerste voltooid, timeout bij tweede create. Groot sync timeout na remote-envelope-ready in eerste sample. Geen operationele tijd afleiden uit timeout. D33 nog niet officieel gereleased.
 
## 0.33.0 – geheugen en meting
Private appOnly gebruikt volledige structurele check en afzonderlijke gesorteerde arrays van bronrecords voor uitsluitend synchrone merge. Bestaande mergeDomain leest bronnen en levert altijd detached canonical output; identieke merge eveneens. Publieke migrate blijft deep-clone. Test op bevroren bronnen, mutatie van geneste resultaatvelden, legacy en ongeldige bron; volledige regressies blijven. Benchmark snapshotdigest verwerkt exacte canonical JSON bytes per top-level record in begrensde chunks; vergelijking met oorspronkelijke digest incl. Unicode, sparse/undefined en deterministische fixture, drie samples en 45s ongewijzigd. Geen overbodige remote fixture bij audit/filter/dashboard/analysis/unlock; beide benchmarkzijden zelfde harness. Log gemeten envelopbytes en voltooide sampletijden ook als worker timeout. Geen claim op nieuwe prestaties vóór onafhankelijke CI.

## R04 – harde remote transportgrens en portabiliteit (besluitvoorbereiding)
Huidige gepinde js/core/github.js schrijft één encrypted JSON-file via Contents PUT, leest Contents GET en fallback Git blobs. Officiële GitHub-documentatie: [Contents](https://docs.github.com/en/rest/repos/contents) ondersteunt GET boven 100 MB niet, [Git blobs](https://docs.github.com/en/rest/git/blobs) ondersteunt blobs tot 100 MB. Groot fixture 112.479.943 plaintext bytes (CI #44), al boven 100 MB én 100 MiB. AES-GCM +16 bytes authenticatietag en Base64 payload = 149.973.280 bytes exclusief envelopevelden (berekende ondergrens voor deze plaintext), geen gemeten echte remote bestandsgrootte. Mock GET/PUT bewijst geen GitHub transportcapaciteit. D33 lost lokale opslag op, niet single-file transport of geheugendruk. Normaal encrypted 29.994.916 bytes, onder harde grens maar nog geen echte transportproef. Persoonlijke JSON portability MAX_PORTABLE_BYTES 16 MiB en MAX_PORTABLE_RECORDS 20.000; normale fixture heeft al 30.000 events, grote 150.000, dus niet alle data via dit formaat export/import; versleutelde backup afzonderlijk. Geen truncatie, compaction, verlagen fixture, of blind verhogen grenzen.
Voorkeursrichting voor afzonderlijk centraal ontwerp: optionele versioned multipart encrypted vault/sync op basis van onafhankelijke immutable blobs en kleine authenticated manifest-pointer met atomaire CAS-publicatie. Verifieer alle onderdelen/digests en AEAD vóór lokale acceptatie; behoud D28–D33, stabiele identities en conflict/recovery, legacy fail-closed, incomplete upload en retry, migratie/rollback, orphanbeleid zonder ongevraagde verwijdering, quota/limieten en privacy. Onderzoek compressie alleen als optionele lossless optimalisatie vóór encryptie, niet als capaciteitgarantie. Alternatieven single-file harde limiet (voldoet niet aan grote scenario), andere transportbackend (grotere scope). Geen ontwerpbesluit tot opdrachtgeverautorisatie; geen Corefork, wijziging aan SyncData of echte netwerkproef. WP8.3 blijft open.

## CI #48 – 0.33.0
Head de14dcb01297ca6b9919583cd8d8cd2f8f712854, tree ba3546313bf15f6c237c131418878b4b7cdc96a1, [CI #48](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47393878168), job 145254116159 success: 227/227 Node, pin/precache, beide Chromiumstappen, chunked digest gelijkwaardig en bevroren bronnen ongewijzigd; legacy quota-behoud bevestigd. Performancejob 145254115609 failure: 13 gepaarde digests gelijk, 5 kandidaat-only, 3 beide timeout. Mediane ms 0.27.0 / 0.33.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 73,29 / 79,88 | 796,89 / 678,12 | 3757,21 / 3031,68 |
| Filter/facets | 11,59 / 3,29 | 106,36 / 31,50 | 574,80 / 146,77 |
| Dashboard | 125,32 / 73,22 | timeout / 847,00 | timeout / 3445,67 |
| Jaaranalyse | 458,26 / 93,30 | 6255,33 / 1053,78 | timeout / 5032,07 |
| Merge | 346,74 / 153,73 | timeout / 1581,49 | timeout / 8412,36 |
| Unlock | 209,76 / 180,39 | 1753,03 / 1405,84 | timeout / timeout |
| Mock sync | 1751,15 / 1290,87 | timeout / timeout | timeout / timeout |

Kleine audit +9,0%, geen gepaarde regressie >10%. Grote merge peak RSS 1.044.868 KiB, #47 1.687.516 KiB (-38,1% tussen verschillende runners incl. testharnas; geen causale of native claim). Grote lokale envelop daadwerkelijk 149.973.584 bytes; remote 149.974.248 bytes. Normal sync één volledige sample 21.379,87 ms, groot unlock één volledige sample 7496,29 ms, groot sync timeout na remote-envelope-ready. Drie volledige scenario's open, geen mediane tijd bij incomplete scenario. Core D33 #83 draft 568e6e3, nog geen officiële release. Pinned Core herhaalt checkedPayload en clones tijdens syncplan/commit/upload; geen bypass. 
## 0.34.0
Vermijd dubbele keyenumeratie en dubbele ISO-dateparse; strikte checks behouden, holes/extra keys en canonical datumgrenzen regressies. Benchmark meet timing/aantal echte hooks en mock GET/PUT zonder wijziging payload, samples, digests, deadline of crypto; beide kanten zelfde harness. Aparte >1 MiB synthetische test echte pinned Contents-to-Blob fallback, missing/invalid blob reject zonder lokale mutatie/PUT, valid merge exact duurzame upload en heropen. Niet live. [Transportvoorstel](phase-8/transport-proposal.md) uitgewerkt als separaat centraal ontwerp ter toestemming. Voorkeur minimale transport-only splitsing eerst, onafhankelijk AEAD/chunkformat alleen na nieuwe ontwerpacceptatie. Geen Core/SyncData wijzigingen, geen fase 9. 37/48 technisch/formeel 78,5%. Nieuwe exacte CI vereist.

## CI #49 – 0.34.0
Head cf89a9a67ae2d58bdd2cd6462ca3a2ac13ddd4f0, tree 34788023affab38a43e29dff54a4aa31ad3added, [CI #49](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47404058916), job 145289800672 success: 230/230 Node, beide Chromiumstappen, pin/precache, array-/datum-equivalentie en >1 MiB pinned mock Contents->Blob (missing/invalid no PUT/no local writes, valid durable PUT/reopen) groen. Geen live API-proef. Performance 145289801205 failure: 13 gepaarde digests gelijk, 5 kandidaat-only, 3 beide timeout. Mediane ms 0.27.0 / 0.34.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 68,06 / 57,47 | 825,76 / 657,11 | 3616,37 / 2921,97 |
| Filter/facets | 11,45 / 8,11 | 100,02 / 29,72 | 545,01 / 146,40 |
| Dashboard | 115,53 / 67,77 | timeout / 809,54 | timeout / 3636,25 |
| Jaaranalyse | 334,96 / 89,27 | 6260,38 / 1043,55 | timeout / 4773,57 |
| Merge | 316,76 / 144,41 | timeout / 1504,19 | timeout / 7669,89 |
| Unlock | 262,48 / 178,96 | 1750,71 / 1358,85 | timeout / timeout |
| Mock sync | 2310,73 / 1668,54 | timeout / timeout | timeout / timeout |

Geen gepaarde regressie >10%. Normal sync één complete sample 19.330,96 ms; 14 validatorcalls 8.171,87 ms cumulatief inclusief create (niet uitsluitend sync), merge 1427,88 ms, migrate 464,20 ms. Groot unlock eerste complete sample 6716,15 ms; drie validatorcalls inclusief create 9244,22 ms, tweede create timeout. Groot sync timeout na mock-get-ready, geen complete sample. Geen bewijs redundantie/veilig verwijderen checks, geen Corefork. D33 PR #83 draft 568e6e3.
## Centrale ontwerpautorisatie en 0.35.0
Opdrachtgever autoriseert uitsluitend centraal multipart-ontwerp op aparte branch en PR, afgestemd op D33, geen centrale implementatie vóór ontwerpacceptatie. [Core concept-PR #84](https://github.com/Gertjun/PWA-Core/pull/84), exact T0 1edc314d9f942009c71f973d3dbae3673e6720d5 / tree 1f3d4214ba670be484687ca7476e7c79e693e53f, basis officiële 1.11.0. Voorkeur bestaande encrypted envelope transport-only, HMAC/HKDF, vaste snapshot en non-force ref, lifecycle/replay/legacy en AC1–AC7; onafhankelijke ontwerp-review open. Geen runtimewijziging centraal. 
App-portabiliteitsaudit: bestaande personal() controleerde recordgrens reeds symmetrisch, dus geen bewijs dat onleesbare export wordt gemaakt. Wel onduidelijke melding en geen exacte recordgrensregressie. 0.35.0 behoudt 16 MiB voor encode/decode en 20.000 records voor encode/decode/merge; de bytegrens is een bestandsgrens, geen extra mergegrens, onderscheidt getypeerde capaciteitsfout in UI, expliciet geen gedeeltelijk bestand; andere invaliditeit blijft generiek. Werkelijke synthetische fixtures exact 20.000/20.001, roundtrip en afwijzing zonder mutatie, bytegrens ongewijzigd. Geen claim dat versleutelde back-up onbeperkt kan worden gebruikt; grote persoonlijke JSON-formaatuitbreiding apart ontwerp. Nieuwe exacte CI vereist. WP8.3 open, fase 5 open, geen fase 9/merge/publicatie. 37/48 technisch/formeel 78,5%.

## CI #50 – 0.35.0 en vervolgonderzoek legacy marker
Head 9b96c92386833464fd6455685b31f935a4cc2a88, tree c34f059f8d72e35d45159c156679cbf46a6a2cc0, [CI #50](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47414738529), job 145327336505 success: 231/231 Node, beide Chromiumstappen, exacte 20.000/20.001 records en bytegrens, legacy quota-behoud bevestigd. Performance 145327337321 failure: 13 gepaarde digests gelijk, 5 kandidaat-only, 3 beide timeout. Mediane ms 0.27.0 / 0.35.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 54,71 / 48,87 | 699,84 / 569,02 | 3312,01 / 2802,61 |
| Filter/facets | 8,31 / 2,39 | 88,61 / 25,27 | 645,99 / 127,59 |
| Dashboard | 93,23 / 69,43 | timeout / 722,36 | timeout / 3157,78 |
| Jaaranalyse | 281,40 / 80,34 | 5598,94 / 1049,09 | timeout / 4719,26 |
| Merge | 256,85 / 141,37 | timeout / 1470,34 | timeout / 7432,34 |
| Unlock | 156,52 / 149,62 | 1499,31 / 1145,07 | timeout / timeout |
| Mock sync | 2004,62 / 995,71 | timeout / timeout | timeout / timeout |

Geen gepaarde regressie >10%; normaal sync twee complete samples 17.151,01 en 15.631,16 ms; cumulatief per sample 14 validatorcalls incl. create 7543,14 en 6600,50 ms. Groot unlock één complete sample 6130,31 ms, timeout bij tweede create; groot sync timeout na vierde validatorcall na GET. Geen complete mediane tijd voor deze drie scenario's. Geen Core bypass, geen criteria aangepast.
Core [PR #84](https://github.com/Gertjun/PWA-Core/pull/84) T0 bronreview correctiekandidaat e9a148c0c1e202fae60418574245ba6a8125e826/tree a9bfed9ba072484f4797b995fdff29c583456bf8. F01 no-validator prepareSyncData vóór remote GET en same-SHA tak zonder decrypt, universele no-local-mutation niet bewezen; onafhankelijke securityreview/compatibiliteitsbesluit open, geen centrale implementatie. App test-only vervolg op 0.35.0: echte gepinde validated Core dirty/clean/force/same-marker-SHA clean en dirty, plus password/key import van onbekend synthetisch markerobject. Geen PUT, geen byte/revisie/payloadwijziging, geen installatie vereist. Marker is opzettelijk onbekend, geen geldig toekomstig manifest; geen bewijs van alle legacy clients, echte QR UI of multipart. Geen runtimeversie- of schemawijziging. Nieuwe exacte CI vereist. WP8.3/fase 5 open, 37/48 technisch/formeel (78,5%), geen fase 9/merge/publicatie.

## CI #51 – 0.35.0 test-only en vervolg
Head 63f2986635116a2202fff919de928bd183677d82, tree c7eddc00e1fbd2c6809982c05353c516d609bd17, [CI #51](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47423286168), job 145357135712 success, 233/233 Node en beide Chromiumstappen. Vijf syncgevallen + password/key import onbekende synthetische marker op daadwerkelijke validated Core 1.10.0 groen: geen PUT, lokale mutatie of installatie. Geen geldige toekomstige manifestcodec of alle legacy-clients getest. Performancejob 145357135009 failure: 13 gepaarde digests gelijk, 5 kandidaat-only, 3 beide timeout. Mediane ms 0.27.0 / 0.35.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 46,97 / 46,78 | 531,51 / 421,53 | 2612,66 / 2100,91 |
| Filter/facets | 7,45 / 2,12 | 66,79 / 18,90 | 372,39 / 95,93 |
| Dashboard | 74,72 / 46,48 | timeout / 542,16 | timeout / 2457,73 |
| Jaaranalyse | 229,02 / 60,20 | 4507,24 / 734,03 | timeout / 3472,03 |
| Merge | 205,36 / 93,69 | timeout / 1068,48 | timeout / 5341,32 |
| Unlock | 135,09 / 127,77 | 1204,83 / 939,03 | timeout / timeout |
| Mock sync | 1167,86 / 839,35 | timeout / timeout | timeout / timeout |

Geen gepaarde regressie >10%; normaal sync twee complete samples 13.142,60/12.203,46 ms; derde na negen validatorcalls timeout. Groot unlock twee complete samples 4834,99/4709,81 ms, derde create timeout; groot sync timeout na zes validatorcalls, geen complete sample. Geen mediane tijden voor incomplete scenario's, geen directe causaliteit tussen runners.
## 0.36.0
Volledige audit behoudt schema, alle issues en causaliteit; auditlokale cycle/checkpoint index en reuse watchEvents, geen cache tussen calls. Mutatie-na-audit en reverse-order regressies. F01 negatieve karakterisering bestaande Core zonder validator: prepareSyncData vóór remote GET kan lokaal duurzame wijziging maken; afzonderlijke bewust geïnjecteerde same-SHA dirty toestand kan uploaden zonder decryptRemote. Beide uitsluitend in-memory/mocked, geen productie of acceptatie van afwijking. Nieuwe exacte CI vereist. Centrale T0 #84 F01 blijft open, D33 niet released; geen centrale runtime, andere apps of SyncData. 37/48 technisch/formeel 78,5%; WP8.3/fase 5 open, geen fase 9/merge/publicatie.


## CI #52 – 0.36.0 (herbeoordeling 5 december)
Head `5d804391f7a737df4e502690a0c115492c6d6615`, tree `46e24f0ee1a84379f604e3086ef412e8e8bd4b56`, [CI #52](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47430349485). Werkelijke joblogs: 145381674512 success, 236/236 Node, beide Chromiumstappen, syntax/pin/precache en eerdere versleutelde upgradeproeven groen. F01 negatieve karakterisering #235–236: echte pinned 1.10.0 zonder validator wijzigt lokale syncstate vóór onbekende markerweigering; bewust geïnjecteerde same-marker-SHA dirty toestand kan uploaden zonder decrypt. Geen claim dat die tweede toestand regulier bereikbaar is; geen live transport. AC4 blijft geblokkeerd, geen acceptatie van afwijking.
Performancejob 145381675234 failure; 18/21 kandidaat voltooid, 13 gepaarde digests gelijk, 5 kandidaat-only, 3 beide timeout. Mediane ms 0.27.0 / 0.36.0:
| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 45,77 / 34,61 | 573,73 / 671,38 | 2510,01 / 2076,50 |
| Filter | 7,40 / 1,94 | 70,97 / 18,68 | 350,51 / 84,00 |
| Dashboard | 65,46 / 43,39 | timeout / 523,85 | timeout / 2222,94 |
| Jaaranalyse | 206,35 / 53,03 | 4357,36 / 778,99 | timeout / 3509,57 |
| Merge | 187,79 / 85,65 | timeout / 1076,04 | timeout / 5025,39 |
| Unlock | 117,63 / 115,60 | 1137,04 / 848,79 | timeout / timeout |
| Mock sync | 1053,03 / 862,79 | timeout / timeout | timeout / timeout |

Normale audit +17,02% (boven 10% reviewgrens; oorzaak onbekend, geen acceptatie of veronderstelde runner-ruis). Normaal sync twee samples 12574,07/11606,65 ms, groot unlock twee samples 4374,79/4191,40 ms, groot sync geen complete sample; geen medianen voor incomplete runs. Grote envelope 149.973.584 bytes. D33 PR #83 M3e head bd94d85041648ffcbf432026d855a501f0c72424 run 47430717775 success, M3f reset en M4/M5 open volgens PR, nog niet officieel released. Multipart T0 PR #84 AC4 FAIL, onafhankelijk ontwerp/securityreview open. Geen verlenging 45s, minder samples, Corefork of bypass.
**Vervolgkeuze (werkvolgorde, geen criteriumwijziging):** eerst normale audit regressie gericht onderzoeken op exact 0.36.0 versus voorganger en baseline, inclusief indexallocatie en negatieve historiegevallen. Geen blinde rerun van volledige matrix zonder nieuwe hypothese; normale/grote sync en grote unlock blijven open en centrale opslag/transportpoorten blijven afzonderlijk. Geen fase 9, merge of publicatie. 37/48 technisch/formeel, 78,5%; fase 8 75%.

## Gerichte auditdiagnose
Afzonderlijke read-only CI-proef op drie exacte runtimecommits (0.27.0, 0.35.0, 0.36.0), dezelfde runner en fixture, drie samples, peak RSS inclusief negatieve controles, 45s per proces, 3 GiB heap. Volledige auditresultaten en drie negatieve gevallen vergelijken; geen vervanging van acceptatiematrix. Geen runtimewijziging. Bewijs nog open.

## Auditdiagnose en integrale CI – 5 december
Diagnostische kandidaat c86b84eb61a934949d42f928f097c66432f5c789 / tree 5b5ae83cef6a95bd753c851c54b41cb2bb192814. [Audit CI](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47498700309), job 145607578024 success: 27 samples; medianen ms baseline/voorganger/kandidaat klein 43.23/46.74/41.30, normaal 543.43/588.69/480.44, groot 2868.00/2305.04/2283.56. Alle positieve en negatieve digests per schaal gelijk. Peak RSS KiB groot 1086560/1051900/1108488 inclusief fixtures en negatieve controles. [Integrale CI](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47498700144), testjob 145607577585 success 236/236, performancejob 145607577345 failure: 18/21, 13 gepaarde digests gelijk en alle gepaarde tijden sneller. Audit klein 49.58/38.31, normaal 581.01/475.66, groot 2469.67/2073.60 ms. Normaal sync twee samples 13122.88/11097.41 ms, derde timeout na validatorcall 13; groot unlock twee samples 4582.22/4486.24 ms, derde create timeout; groot sync geen volledige sample, zeven validatorcalls samen 15540.93 ms. Geen medianen voor incomplete scenario's. Auditregressie niet gereproduceerd in beide nieuwe proeven; oorzaak oorspronkelijke afwijking onbekend. Auditindices behouden, geen criteriumwijziging. Volgende onderzoek: herhaalde volledige validaties en crypto/serialisatie afzonderlijk lokaliseren, generieke optimalisatie alleen centraal en afgestemd met governance/D33; geen bypass. 37/48 technisch/formeel 78,5%, fase 8 75%, WP8.3 open.

## 0.37.0 – structurele validatie met minder tijdelijke allocaties

De vaste veldlijsten voor events en kijkregistraties worden eenmaal opgebouwd. Een event met dezelfde effectieve en geregistreerde instant hergebruikt de binnen hetzelfde event gecontroleerde tekenreeks. Andere instants krijgen de volledige datumcontrole. De cyclustoets bouwt de initiële wachtrij op tijdens het verzamelen van de randen en houdt de aflopende ouderaantallen lokaal per controle. Negatieve regressies toetsen een ongeldige datum en een cyclus met een verder bereikbare ouder. Schema, validatiepoorten en historische regels blijven gelijk.

De gemeten validatorhook bevat de appcontrole. Core's twee defensieve clones in checkedPayload vallen erbuiten. Bij unlock loopt de klok pas vanaf unlockWithPassword, terwijl het 45s-proces ook fixture, create, encryptie en uitkomstdigests bevat. Bij sync ligt de aanmaak van de synthetische remote envelope buiten de klok van syncNow. Binnen syncNow blijven GET-/PUT-bodyconstructie in de mock, Core basis64/JSON, decrypt/encrypt, persist en appreconciliatie verschillende kosten. Hooktijden zijn onvoldoende om de resterende procesduur aan één component toe te schrijven.

**Centraal onderzoeksvoorstel voor #83-eigenaar en Governance.** Vergelijk eerst de grenzen in de officiële D33-basis met de app-pin. Instrumenteer op synthetische data de afzonderlijke clone-, validatie-, reconciliatie-, codec-, crypto- en commitstappen. Meet uitgewisselde bytes en peak RSS en rapporteer voorbereiding apart. Onderzoek uitsluitend hergebruik voor privé-owned, onveranderde snapshots binnen één operatie met revisie- en sessiecontrole. Ontsleutelde bytes gaan door de authenticatie en initiële payloadcontrole. Migratie-uitvoer, payloads met gewijzigde ledgers, callback-uitvoer en samengevoegde snapshots blijven afzonderlijke validatiegrenzen. Check onder meer muterende callbacks, stale revisies, abort, conflicten/restore, dezelfde SHA met gewijzigde lokale data en exacte durabiliteits-ack. Geen centrale implementatie of wijziging in app-pin als onderdeel van dit voorstel.

**D33-integratievoorwaarde.** Core #83 M3f.2 toont de tombstone op cdba0d2bb99dc66b5f08e08a693c4b523ec22a67, CI 47499529563. Cleanup, lifecycle, M4/M5 en officiële release blijven open. Na officiële release volgen manifest- en checksumcontrole, expliciete backendkeuze, synthetische migratie- en terugvalproeven, heropening/kwotafouten, geauthenticeerde koppeling, revisiegebonden sync en fysieke iPhone/iPad/Windows-controles. De Core-fixture van 44.365.729 plaintext bytes vervangt de Films-proef met een envelope van 149.973.584 bytes niet. Lokale capaciteit en remote transport blijven afzonderlijke poorten.

Lokale Node 24-proef, drie synthetische samples per variant voor validateDomain, v0.36.0 → v0.37.0: mediaan normaal 319,82 → 208,35 ms, groot 1531,01 → 1353,70 ms. Peak RSS normaal 154.916 → 154.980 KiB, groot 369.988 → 363.572 KiB. Deze gerichte proef meet de structurele functie; de ruwe sync- en unlockindicaties zijn gemengd en geven geen prestatieconclusie. Node-regressie 237/237, pin (21 Core-bestanden), precache (65) en syntax lokaal groen. Onafhankelijke exacte CI is vereist.

## CI #56 en vervolgkandidaat 0.38.0

[CI #56](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47505195629) voor 0.37.0 op `c690560d2d352854be107e7880e1e946725c3c80`, tree `d00fdbaf744bac6933408f20d26ab729a39b1861`. Job 145627776618 slaagde met 237 Node-tests en beide Chromium-proeven. Performancejob 145627776832 voltooide 18/21 scenario's. De 13 gepaarde digests waren gelijk en er was geen gepaarde regressie boven 10%. De timeouts betroffen normale mock-sync, grote unlock en grote mock-sync. De proef omvat drie samples en voorbereiding per proces binnen 45 s. De mock meet verwerking door de app en Core. Browserquota en remote capaciteit hebben eigen acceptatiepoorten.

0.38.0 beperkt het graafwerk in de audit voor een enkel `watchRecorded`-event en voor kijkrondes waarvan uitsluitend een causaal voorafgaand start-event aanwezig is. Bij meer cyclusbewijs blijven causale maxima bepalen of het kijkmoment geldig is. Een nieuwe negatieve regressie laat een structureel geldige kijkregistratie zonder causaal voorafgaande start door de volledige audit afwijzen. Lokale Node 24 (238/238), syntax, Core-pin (21 bestanden) en precache (65) geslaagd. De lokale auditdiagnose draaide per schaal en versie tweemaal drie samples in afwisselende volgorde. Alle geldige en drie negatieve resultaatdigests kwamen overeen. Auditmedianen groot waren 2,43–2,66 s op 0.37.0 en 2,30–2,39 s op 0.38.0. Op normale schaal overlapten de metingen. De uitkomst van de onafhankelijke functionele en schaalproeven staat hieronder.

PWA-Core [PR #84](https://github.com/Gertjun/PWA-Core/pull/84) specificeert herstel bij een verloren of onduidelijk publicatieantwoord in ontwerpcommit `b62cbcbe373ecfbe3557ddf85d62d7d5bf975a65`. AC4 blijft geblokkeerd voor legacy in-place migratie. Een officiële D33-release, remote transportbewijs en fysieke platformproeven blijven voorwaarden voor de eindacceptatie. WP8.3 is open. Fase 8 staat technisch en formeel op 75%. Het programma staat technisch en formeel op 37/48 werkpakketten en 78,5% gewogen.

### Resultaat op de exacte runtimekandidaat

0.38.0, commit `299177c9368d46a50fc2227d41e7ac635bda5ad9`, tree `978ca4339b7963dc8ffe79176fbaf72c63ce5b8f`: [CI #57](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47506998397) job 145633465909 groen (238/238 Node en beide Chromium-proeven). Performancejob 145633465641 rood: 18/21 scenario’s, 13 gelijke gepaarde digests en geen gepaarde regressie boven 10%. Normale mock-sync en grote unlock haalden elk twee van drie samples, grote mock-sync nul binnen de ongewijzigde procesgrens van 45 s.

De grote sync bereikte na mock-GET nog validaties 4–7 en migratie. De grote unlock liep vast in de voorbereiding van het derde sample. Een optimalisatie van alleen de gemeten unlock-operatie adresseert die voorbereiding niet. Het bestaande gerichte audit- en datumonderzoek rechtvaardigt op dit moment geen volgende integrale run. Zie [D33-integratie en performanceproef](phase-8/d33-integration.md) voor de volgende hypotheses en poorten.


## CI-diagnostiek 5 december – exacte test-only kandidaat

Commit `f992e4e6a7cd1eea0d0fac4af32e33c9b7633edf`, tree `9098f171ea6bc2884db8c89ea9612de065c4952e`, runtime blijft 0.38.0 / officiële pin 1.10.0. [CI 47519219469](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47519219469): testjob 145671560731 success, 238/238 Node en beide Chromiumstappen; performancejob 145671560486 failure. 18/21 scenario's voltooid, 13 gepaarde digests gelijk, 5 kandidaat-only, 3 beide timeout. Alle gepaarde medianen verbeteren. [Auditdiagnose 47519219478](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47519219478): 27 samples en gelijke positieve/negatieve digests; normale audit 488,05 / 477,35 / 611,66 ms (baseline/previous/current), hoewel runtime previous en current gelijk is. Integrale run normale audit 683,05 / 470,35 ms; afzonderlijke regressie niet gereproduceerd, oorzaak variatie onbekend.

| Operatie | Klein baseline/kandidaat (ms) | Normaal | Groot |
|---|---:|---:|---:|
| Audit | 55,05 / 41,49 | 683,05 / 470,35 | 3099,04 / 2161,37 |
| Filter | 8,56 / 2,96 | 85,16 / 23,38 | 472,30 / 111,58 |
| Dashboard | 90,68 / 49,89 | timeout / 632,58 | timeout / 2624,18 |
| Jaaranalyse | 258,52 / 68,65 | 5133,91 / 778,38 | timeout / 4048,26 |
| Merge | 252,51 / 109,03 | timeout / 1150,11 | timeout / 6175,49 |
| Unlock | 155,01 / 144,61 | 1482,38 / 1049,39 | timeout / timeout |
| Mock sync | 1389,10 / 838,97 | timeout / timeout | timeout / timeout |

- Normale mock-sync: twee complete samples inclusief uitkomstdigests. Operatie 15.876,10 en 14.739,02 ms; 14 validatorcalls per sample (6260,41 / 5649,87 ms inclusief create; niet uitsluitend sync). De derde create eindigt op elapsed 44.430,79 ms, vlak voor de 45s-procesgrens.
- Grote unlock: eerste volledige sample operatie 5251,23 ms, inclusief bewijs klaar op elapsed 24.738,75 ms. Tweede unlock-operatie voltooid op elapsed 44.934,11 ms (5080,68 ms operatietijd), maar bewijs niet voltooid; dus één compleet sample, geen mediane tijd. Tweede create eindigt op 39.853,20 ms.
- Grote mock-sync: eerste create eindigt op 18.032,87 ms; remote envelope gereed op 24.685,99 ms; mock GET-ready 30.555,08 ms, RSS 3.195.805.696 bytes, external 865.824.431 bytes (arrayBuffers is onderdeel van external). Vijf validatorcalls bereikt, laatste op elapsed 41.800,49 ms; geen complete sample, geen einddigest of mediane tijd. Dit is een mock met volledige JSON/base64-wrapping, niet gemeten netwerk- of native browserperformance.
- Stage-elapsed begint na imports; 45s-deadline omvat het hele proces. RSS/heap/external zijn momentopnamen; de maxRSS van complete samples is een procespiek. De vergelijker bewaart geselecteerde checkpoints, geen volledige trace. Geen causale toerekening van alle resterende tijd aan één component, geen lagere deadline-eis of minder samples.

### Volgende afgebakende hypothese: private persist-snapshot

Broncontrole op gepinde vault-factory.js 1.10.0 (regels 32–43, 223–237) en D33-head `a0f94e1f1b709e480aabe3f538b43f416d9969b6`: checkedPayload maakt bij opt-in een private snapshot en geeft een afzonderlijke clone aan de validator; persist maakt daarna nog een structuredClone van de teruggegeven snapshot. Bij no-validator retourneert checkedPayload de oorspronkelijke referentie, zodat de persist-clone dan essentieel blijft. D33 gebruikt eveneens createVault in de sessielaag; geen claim dat de geïsoleerde proef de IndexedDB-lifecycle meet.

Lokale Node 22.16.0 modelproef (50.000 vereenvoudigde synthetische events, 6 afwisselende samples per variant, GC vóór iedere sample, deep equality na de timer). Bestaande drie clones mediaan 245,78 ms, alternatief twee clones bij validator / één bij no-validator 150,76 ms (−38,7% in dit model). Zeven assertions per variant toetsen callbackmutatie, achteraf gemuteerde callbackreferentie, input- en outputisolatie, false/throw/Promise-weigering en no-validator-isolatie; alle geslaagd. Alle twaalf sample-uitkomsten gelijk aan input. Model gebruikt vereenvoudigde validator, niet echte Core, geen encryptie/duurzame write/epoch/queued interleavings en geen piekgeheugenbewijs. Geen generieke veiligheidsclaim. Alleen als centrale eigenaar afzonderlijk de private plain-JSON ownership-grens en foutsemantiek bewijst, kan deze hypothese verder worden beproefd: muterende/lekkende callbacks, afwijkende waarden, stale revisions, lock/reset, opeenvolgende pending writes, flush/abort/retry, exact revision-ack, no-validator legacy en D33 lifecycle. Geen hergebruik van validatoruitkomsten, geen wijziging aan Core-pin of runtime.

Governance ondersteunt geïsoleerd synthetisch onderzoek ([Core #83 reactie](https://github.com/Gertjun/PWA-Core/pull/83#issuecomment-7436481075)); D33-eigenaarbevestiging voor centrale vervolgwijziging nog niet vastgesteld. Geen volledige rerun zonder betekenisvolle kandidaat; WP8.3 blijft open (37/48 technisch en formeel, 78,5% gewogen; fase 8 75%). Fase 5 open, fase 9 niet geautoriseerd. Geen merge, release, publicatie of SyncData.

### Herpeiling 6 december

D33-kandidaat `78e0d9b83e387addd45c5c0bb8eb64675c977045` (tree `39b5db83e08190b0fd87f4183cd66afedf291cb7`) heeft [geslaagde CI 47533010084](https://github.com/Gertjun/PWA-Core/actions/runs/47533010084) met 246 Node-tests. De synthetische Chromium-fixture heropende de kluis koud en offline via een service worker, met de privacyafscherming actief en nul serververzoeken. Dit bewijs geldt voor de D33-fixture. De volledige Films-shell, fysieke platformproeven, capaciteit op Films-schaal en de officiële D33-release blijven afzonderlijke poorten.

De [T0-bronbeoordeling](https://github.com/Gertjun/PWA-Core/pull/84#issuecomment-7436398326) en het [herstelmodel](https://github.com/Gertjun/PWA-Core/pull/84#issuecomment-7436490996) gelden voor ontwerp `b62cbcbe373ecfbe3557ddf85d62d7d5bf975a65`. AC4 blijft geblokkeerd voor in-place migratie met oude schrijvers. AC2 en AC3 vereisen bewijs dat de publicatie-intent een D33-heropening overleeft en destructieve acties blokkeert tot een geauthenticeerde, duurzaam opgeslagen hersteluitkomst. AC1 en AC5–AC7 houden hun eigen bewijsvereisten. Onafhankelijke menselijke beveiligingsbeoordeling en ontwerpacceptatie blijven open.

De [Governance-brontoets](https://github.com/Gertjun/PWA-Core/pull/83#issuecomment-7439890689) bevestigt de extra clone op de validatorroute. De negatieve controle met een SharedArrayBuffer-view laat zien dat het model alleen onder een bewezen JSON-contract conclusies over eigendom kan dragen. Op het actuele D33-head gebruikt `persist` nog steeds `structuredClone(checkedPayload(data))`. Bewijs eerst het domein van álle toegelaten ingressroutes, inclusief legacy zonder validator, en behoud callbackisolatie, foutvolgorde, revisie-ack en sessiegrenzen. Een centrale runtimeproef wacht op bevestiging door de D33-eigenaar.

### v0.39.0 – structurele controle van ouderrelaties

De structurele kluisvalidator doorloopt de bestaande ouderrelaties met een expliciete stapel. Een ouder die nog op de huidige stapel staat bewijst een cyclus. Afgeronde ouders kunnen worden gedeeld. Een afzonderlijke index van kinderen en kaart van inkomende relaties zijn daarmee overbodig. De bestaande inhoudelijke en causale controles blijven actief. De regressieproef controleert gedeelde ouders, een omgekeerde keten van 12.000 events, een cyclus en een ontbrekende ouder.

Lokale Node 24.22.3-proef met zes afwisselende runs per variant, dezelfde synthetische fixtures en GC vóór iedere meting. Mediane duur van alleen `validateDomain`, in ms:

| Schaal | Oorspronkelijke eventvolgorde, basis → kandidaat | Omgekeerde volgorde, basis → kandidaat |
|---|---:|---:|
| Normaal | 225,5 → 198,5 | 300 → 251,5 |
| Groot | 1807 → 1580,5 | 1388 → 1242,5 |

Lokaal zijn 239 Node-tests geslaagd, evenals de Core-pincontrole (21 bestanden) en precachecontrole (65 entries). Dit meet geen piekgeheugen of integrale syncduur. De onafhankelijke schaalpoort behoudt drie samples per scenario binnen 45 s, inclusief de bestaande digest- en uitkomstcontroles.

### Onafhankelijke validatie v0.39.0

v0.39.0 op `a1dbb03732c3fa1ea6bb9c73d85cf025e8c0d009`, tree `dacb43cb3bf95a2a4f0c653fe6b7bf3cbeb7b4db`: [CI #61](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47626834815) bevestigt 239/239 Node en beide Chromium-proeven. De schaaljob is rood met 19/21 volledige scenario’s, 13 gelijke gepaarde digests en geen gepaarde regressie boven 10%. Normale mock-sync: 3/3 volledige samples, mediaan 9,85 s operatietijd. Grote unlock: 2/3 en grote mock-sync: 0/3 binnen de bestaande procesgrens van 45 s. WP8.3 blijft technisch en formeel open.

CI draaide op merge-ref `f82d50f010149f33e583bcb6fd18ff9feb706c44` met dezelfde kandidaat-tree. De normale mock-sync voltooide samples van 11,12 / 9,85 / 9,55 s; de vaste fase-7-baseline gaf daarvoor een timeout. De derde grote unlock bereikte het einde van create op 44,49 s. Grote mock-sync bereikte validatorcall 7 op 41,62 s zonder voltooid eindbewijs. [CI #59](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47625746843) kwam met dezelfde runtime op 18/21, met 2/3 normale syncsamples. In de lokale vergelijking voltooiden zowel v0.38.0 als v0.39.0 2/3 normale syncsamples, 2/3 grote unlocksamples en 0/3 grote syncsamples. Het verschil tussen runners toont variatie; het bewijst geen gegarandeerde verbetering voor normale sync. De onafhankelijke auditworkflow op de PR herhaalt historische referenties. Het kandidaatbewijs komt uit de integrale schaaljob.

De oude en nieuwe structurele validator gaven dezelfde uitslag op 4.096 synthetische oudergrafen (543 geaccepteerd, 3.553 afgewezen). De lokale volledige grote audit had gelijke positieve en negatieve digests en in twee omgekeerd geordende vergelijkingen een procespiek van 1.118.108–1.154.560 KiB voor v0.38.0 en 1.018.356–1.045.972 KiB voor v0.39.0. De auditmedianen overlapten (2,12–2,33 s versus 2,15–2,16 s). Dit is lokaal auditbewijs. Opslag-, native en transportcapaciteit vereisen afzonderlijk bewijs.

De browserversieverwachtingen volgen de appconfiguratie; de versies van oude upgrade-fixtures zijn expliciet gepind. De tussenrun na die aanpassing strandde op een afgekapt bestand. CI #61 bevestigt de herstelde scripts en de upgradeproeven. Core [D33 #83](https://github.com/Gertjun/PWA-Core/pull/83) blijft concept; de officiële Core-release is v1.11.0 en Films gebruikt v1.10.0. Het transportontwerp blijft bij [Core #84](https://github.com/Gertjun/PWA-Core/pull/84). Technisch en formeel: fase 8 75%, totaal 37/48 werkpakketten en 78,5% gewogen.


### Gerichte vervolgdiagnose – 6 december, v0.39.0 ongewijzigd

De actuele bron op `2a3d603dbfe2a7984fb5733e0af8dadcd1700f99` is gelezen. Drie afgebakende varianten zijn uitsluitend in een geïsoleerde V8-uitvoeromgeving vergeleken met de exacte `js/data/validation.js` en `js/data/schema.js` (imports/exports verwijderd voor de lokale functiebundel, één voorgestelde wijziging per variant) en de bestaande normale `tests/performance-fixture.mjs` (1.000 titels, 10.000 afleveringen, 30.000 events). Afwisselende volgorde, Date.now, geen expliciete GC of Node-versie-/piekgeheugenbewijs. De getallen zijn alleen gerichte validatorindicaties, niet vergelijkbaar met de onafhankelijke Node-schaalpoort.

| Hypothese | Baseline samples (ms) | Variant samples (ms) | Mediaan basis → variant | Uitkomst |
|---|---|---|---|---|
| `dense` en `exact`: expliciete loops i.p.v. every, dezelfde checks | 520/442/425/481/484/447 | 473/458/431/496/498/488 | 464 → 480,5 | Niet opnemen |
| `eventDates`: vergelijk recordedAt met ISO-weergave van vooraf gecontroleerde createdAt, exact 24 tekens, behoud dateFields | 480/495/453/470/426/434 | 432/449/422/460/443/439 | 461,5 → 441 | Kleine indicatie (−4,4%), geen integrale schaalwinst bewezen |
| `exact`: volgorde-fastpath met oorspronkelijke hasOwn-fallback, originele veldvolgorde | 550/439/439/445 | 509/474/503/445 | 442 → 488,5 | Niet opnemen |
| Zelfde volgorde-fastpath, omgekeerde veldvolgorde per record | 463/439/439/442 | 439/447/495/505 | 440,5 → 471 | Niet opnemen |

Alle geldige fixtures werden geaccepteerd. Bij de datumvariant verwierpen beide validators dezelfde negen negatieve varianten van recordedAt (null, undefined, ontbrekende milliseconden, offset, afwijkende milliseconde, ongeldige kalenderdatum, afwijkende case, uitgebreid jaar en trailing newline). Geen volledige equivalentie-, browser-, heap- of operationele syncproef. Datumoptimalisatie niet opnemen zonder aantoonbaar integraal voordeel; de eerdere datumproef gaf evenmin voldoende schaalsignaal. Geen runtime- of testcode gewijzigd.

**Heranalyse van onafhankelijk logbewijs:** [CI #61, performancejob 146010191022](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47626834815/job/146010191022), kandidaat `a1dbb03732c3fa1ea6bb9c73d85cf025e8c0d009`. De uitgegeven laatste en voltooide checkpoints zijn opnieuw gededupliceerd en op verstreken procestijd gesorteerd. Correctie op eerdere samenvatting: de zevende validatorcall van grote sync eindigt op 39,206 s; de eerste migrate-hook eindigt op 41,624 s, niet de zevende validatorcall.

| Groot scenario | Checkpoint / fase | Verstreken procesduur of faseverschil |
|---|---|---:|
| Unlock sample 1 | create gereed / unlock gereed / bewijs gereed | 12,006 / 15,909 / 17,244 s |
| Unlock sample 2 | create gereed / unlock gereed / bewijs gereed | 28,239 / 32,073 / 33,369 s |
| Unlock sample 3 | create-start → create gereed | 33,489 → 44,488 s (10,999 s) |
| Unlock | Eerste twee gemeten unlock-operaties | 3,903 / 3,834 s |
| Sync sample 1 | create gereed / remote envelope gereed / mock GET gereed | 13,866 / 18,662 / 23,047 s |
| Sync sample 1 | validatorcall 7 gereed / migrate 1 gereed | 39,206 / 41,624 s |
| Sync sample 1 | zeven gemeten validatorhooks samen, incl. twee tijdens create | circa 11,939 s |
| Sync sample 1 | RSS-observatie bij mock GET gereed | 2.945 MiB |

De grote unlock loopt vooral tegen cumulatieve voorbereiding, operationele tijd en digestbewijs aan; de derde create alleen neemt vrijwel de laatste 11 s in beslag. De grote sync besteedt vóór syncNow al circa 18,7 s aan fixture, referentiebewijs, create en remote envelope. De resterende 26,3 s omvatten de sync en het uitkomstbewijs. Geen volledige sample en geen operatiemediaan afleiden. Hookmetingen zijn niet het totale procesbudget of gegarandeerd exclusief; RSS is een checkpoint (geen piek, rendererheap of native apparaatlimiet). De uitkomsten onderbouwen de bestaande centrale onderzoeksvraag: meet snapshotkopieën, crypto/serialisatie, durable create/reopen en reconciliatie afzonderlijk in de echte integratie, zonder vereenvoudiging van fixtures, digestbewijs, drie samples of 45 s. Zie [D33-integratie](phase-8/d33-integration.md). D33 #83 en multipart #84 bij herpeiling ongewijzigd; centrale schrijfeigenaar nog niet bevestigd voor de performanceproef. Geen extra CI zonder betekenisvolle runtimekandidaat. WP8.3 open, fase 8 75%, totaal 37/48 en 78,5% technisch en formeel. Geen fase 9, release, merge, SyncData of versoepeling.


### Hervatting 9 december 2026 — CI #62 en D33-herpeiling

Schrijfrecht formeel teruggegeven aan A-FILMS-CHAT-20261207-1429-01 in [PR #1](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7546943378); opdrachtgever bevestigt hervatting. Overdrachtshead `25d42f866a1df9ba15127292a537ac49eeaa0a76`, tree `c5750674770320c794cb3ba614e0aea98aff2bd0` volgens overdrachtsrecord (tree niet zelfstandig uitleesbaar via huidige connector). AGENTS.md blob `ab991ed545899361366b3e0dc349a22d5fa12747`, normaanwijzing 6deafef6; historische WP5b-reviewtekst niet opnieuw als open poort interpreteren. Vergelijking met runtimekandidaat a1dbb037: alleen zes Markdown-bestanden gewijzigd. Core-pin v1.10.0 onveranderd.

[CI #62](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48273872294) afgerond: functionele job 148198439764 groen (239/239 Node, beide Chromium-proeven), performancejob 148198439352 rood. Beide ruwe logs tonen checkout van merge-ref `2ca62c261d749c5223decd2660353561f45c0f36` (merge van exacte head in a9079e7b); compare head → merge-ref geeft nul gewijzigde bestanden. Geen zelfstandige tree-hashcontrole. De [auditdiagnose #9](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48273872297) is groen maar historische referenties, geen volledige kandidaatacceptatie.

Alle 21 PERF-resultaten uit ruwe log geparseerd: 18 volledige kandidaten, 13 gelijke gepaarde digests, vijf kandidaat-only (baseline timeout), drie kandidaat-timeouts. Auditmedianen t.o.v. vaste v0.27.0 op deze runner: klein 100,43 → 50,20 ms; normaal 757,07 → 514,50 ms; groot 3516,50 → 2265,56 ms.

| Open poort | Waarneming #62 | Beoordeling |
|---|---|---|
| Kleine unlock | baseline 185,53 ms, kandidaat 259,40 ms; +39,82%; gelijke digest | >10% review OPEN; #61 op dezelfde runtime −8,09% (120,49 → 110,74 ms). Runner-/procesvariatie mogelijk, oorzaak niet bewezen. Geen tolerantieaanpassing. |
| Normale mock-sync | 1/3 volledig, 17,776 s operatie | FAIL procespoort, geen mediaan; #61 3/3 |
| Grote unlock | 1/3 volledig, 6,712 s operatie; eerste create gereed 20,401 s, bewijs 29,465 s; tweede validatorcall 38,570 s | FAIL procespoort; #61 2/3 |
| Grote mock-sync | 0/3; create 21,726 s, remote envelope 29,533 s, mock GET gereed 36,304 s, validatorcall 4 gereed 44,833 s | FAIL procespoort, geen operatiemediaan; RSS bij GET 3139084288 bytes (checkpoint, geen piek/native limiet) |

Geen gepaarde digestafwijking; geen uitspraak over niet-voltooide scenario’s. Verschil met #61 zonder runtimeverschil toont dat eerdere marges niet robuust zijn, geen bewezen code-regressie. Bij eerstvolgende betekenisvolle kandidaat kleine unlock expliciet opnieuw beoordelen tegen dezelfde baseline, ruwe sample-/setup-/validator-/geheugenmetingen naast integrale gate; geen selectieve vervanging van samples of verruiming van 45 s/drie samples. Geen herhaalde CI-dispatch voor dezelfde runtime.

D33 heeft inmiddels bronmatige voortgang op de eerder ontbrekende UI-context; zie [integratievoorbereiding](phase-8/d33-integration.md). Officiële release, normale entry, capaciteit, migratie, remote transport, fysieke proeven en onafhankelijke integrale acceptatie blijven open. Geen lokale Core-fork of app-only bypass. WP8.3/fase 5 open, fase 8 75%, totaal 37/48 (77,1% ongewogen; 78,5% gewogen) technisch en formeel. Geen fase 9, release, merge, publicatie of SyncData.

## 0.40.0 — audit-lokale expliciete ketenproef, 9 december 2026

Basis `f4429fb71461b95ce0fd697022c4dfab976eb023` / `014999166933e4cc37509288aacb759783b96d31`. [Voorgaande diagnose](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7553477617), [singleton-voorproef](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7553772762), [scope-reservering](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7554587536).

Laatste onafhankelijke Films-meting vóór deze kandidaat: [CI #63](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48276766894), head f4429fb71461b95ce0fd697022c4dfab976eb023, job 148208456494 success (239/239 Node en beide Chromium-proeven), job 148208457003 failure. 18/21 volledig, 13 gepaarde digests gelijk; normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Kleine unlock 182,40 → 166,68 ms (−8,62%); eerdere regressie niet gereproduceerd, geen causale verklaring. Geen medianen voor onvoltooide scenario's.

De nieuwe lokale helper auditCausalIndex wordt uitsluitend gebruikt in auditHistory, na de ongewijzigde volledige validatePayload/validateDomain-poort op een stabiele JSON-snapshot. Elke geoptimaliseerde groep vereist een canonieke eventidentiteit in de index, juiste aggregate, lege root-parentlijst en bij iedere volgende event exact één parent die de onmiddellijk vorige event is. Duplicaat-ID's schakelen de optimalisatie uit. Bij twee events binnen dezelfde bewezen keten is de rangordevergelijking equivalent aan het volgen van de ouderketen; singleton-maxima binnen die keten vereisen geen tweede ouderwalk. Voor alle overige groepen, cross-group queries, niet-canonieke singletons en multi-event maxima blijft de oorspronkelijke DAG-route intact. Geen timestamp-/UUID-orde als bewijs, geen publieke validatoroverride, geen cache of proof over snapshots, geen wijziging aan bestaande causality.js, structuur-/schema- of Core-contract. De helper is niet bedoeld voor muterende accessors/proxies buiten het bestaande JSON-contract.

**Gerichte preflight (auteursbewijs):** echte Node 22.16.0 op de exacte oorspronkelijke causality.js-blob a97967d4b0b57fd3dd1024fdd9b19c56c629f5c5, nieuwe helperblob 5e35d029b2c1ce474bfed5abd4512ea1f475dcd0 en testblob 28acb7a84bdcd7df24bbb0f211ea27e4d2bf4212. 4/4 Node-tests groen, 1.024 vijf-node DAG-configuraties × drie volgordes = 3.072 grafen; 110.592 precedes- en 98.304 maxima-vergelijkingen, plus cross-group, incomplete/invalid, duplicate, foreign singleton, frozen input en nieuwe audit na mutatie. Syntax van helper en beide nieuwe tests lokaal gecontroleerd. De vier nieuwe integratietests (blob 88c552bfe77c0b1fc6aaa695767bc55801302a7e) in geïsoleerde bronbundel op zowel basis als kandidaat uitgevoerd, 4/4 per variant gelijk; geen echte Node-uitvoering van die integratietests in deze sessie. Daarnaast afzonderlijke volledige audit-/vaultvalidator-differentiaalproef 35/35 gelijk incl. issuevolgorde, conflicts, schema, correcties, legacy en snapshotmutatie. Alleen synthetische fixtures.

| Schaal | Basis (ms) | Exacte helper (ms) | Mediaan |
|---|---|---|---|
| normaal | 708 / 692 / 679 | 558 / 566 / 571 | 692 → 566 (−18,2%) |
| groot | 4065 / 4091 / 3711 | 3212 / 3204 / 3256 | 4065 → 3212 (−21,0%) |

Afwisselende drie samples per variant op bestaande performanceFixture normal/large in V8-bronbundel met Date.now; geen GC/piekheap-, Node-runner- of integrale crypto/opslag/sync-/45s-acceptatieclaim. Deze vergelijking is **tegen v0.39.0** voor de geïsoleerde auditdiagnose; vaste v0.27.0-acceptatiebaseline, drie samples, volledige procesdeadline 45 s en alle bestaande digest-/regressiecriteria blijven ongewijzigd. Geen volledige lokale checkout beschikbaar (rechtstreekse GitHub-hostresolutie niet beschikbaar); officiële v1.10.0 immutable tag, manifest en 21 allowlisted Core-blobs rechtstreeks tegen GitHub-tree vergeleken, statische precache uit 65 bestaande plus één nieuw lokaal modulepad, geen wijziging aan pin/manifest/Core/workflows. De bestaande Node pin/precache, volledige suite, Chromium en performance-CI op de exacte nieuwe kandidaat moeten onafhankelijk worden uitgevoerd. Geen bypass of acceptatie. App/cache versie 0.40.0 gelijk.

WP8.3 en fase 5 technisch/formeel open; fase 8 75%; totaal 37/48 (77,1% ongewogen en 78,5% gewogen) technisch/formeel. Geen fase 9, D33-integratie, multipart, productiegegevens, live provider, merge, release of publicatie.

## D18 — geaccepteerde herijking van de benchmark

D18 geaccepteerd op 9 december 2026 ([besluit](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7557430265)). Nieuwe test-only benchmarkkandidaat met 45/120/300 s workerwatchdogs en afzonderlijke operatiedoelen, dezelfde oorspronkelijke datasets, baseline v0.27.0, drie samples, integriteitschecks en 3072 MiB heap; performancejobbudget 60 min wegens maximaal 53,5 min totale workerwatchdogs. Volledige onafhankelijke kandidaat-CI open. Runtime/cache v0.40.0, Core v1.10.0 ongewijzigd. Laatste runtime-CI 48327735335: functioneel 247/247 + beide Chromium groen, schaal 18/21, 13 gelijke gepaarde digests, kleine unlock +17,60% review-open; historisch 45s-resultaat blijft FAIL. WP8.3, D33, remote multipart en fysieke capaciteit afzonderlijk open. Zie het [D18-contract met exacte matrix, rapportage, preflight en exitsemantiek](phase-8/performance-policy.md). Oude hoofdstukken en 45s-resultaten behouden als historisch bewijs. Niet verwarren met formele WP8.3-acceptatie. Fase 8 75%, totaal 37/48, 78,5% gewogen technisch/formeel. Geen centrale implementatie of publicatie.
