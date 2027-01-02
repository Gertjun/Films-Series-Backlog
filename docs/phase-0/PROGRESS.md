# Voortgang

2 januari 2027 · [Actuele stand](../../README.md#actuele-stand): ontwikkelversie 0.46.0 met Core v1.13.0 en de vernieuwde [Terugblik](../phase-8/screens.md#terugblik-0460). De D18-meting haalt 21 van 21 doelen; zeven scenario's vragen nog beoordeling, dus WP8.3 blijft open. Niet in gebruik genomen.

29 december 2026 · [Films 0.45.1 en Core v1.13.0](../phase-8/core-1130.md): minder herhaalde controles bij het synchroniseren en de wachtwoordreparatie uit v1.12.3. WP8.3 blijft open. Niet gepubliceerd; samenvoegen en ingebruikname vragen elk een akkoord.

28 december 2026 · Kandidaat 0.44.0 bouwt de [echte TMDB-koppeling](../phase-5.md), alleen in het werkgeheugen. Samenvoegen en ingebruikname vragen elk een akkoord.

28 december 2026 · Kandidaat 0.42.0 voegt de [TMDB-schermen met verzonnen gegevens](../phase-5.md) toe, zonder verbinding met TMDB. Niet gepubliceerd; de D17-poorten blijven gesloten.

28 december 2026 · [Films 0.41.2 en Core v1.12.2](../phase-8/core-122.md) vervangt de eerdere kandidaat. IndexedDB behoudt geplande synchronisatie na geweigerde invoer en bij appinstellingen. De eigen instellingenschermen van Core en opslaan tijdens vensterwissel blijven uitzonderingen. WP8.3 open, geen ingebruikname. Eerdere standen hieronder zijn historisch.

Fase 0 formeel geaccepteerd op 21243207fd5e705a5079ea3c48375252f1e93e67. Fase 1 formeel geaccepteerd op b22760b9f2449b79f36c497b7e0c1d3682483c81, [CI 47223897540](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47223897540), [technisch acceptatiebewijs](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7395120863), inclusief beperkingen. WP0.1–0.4 en WP1.1–1.5 gereed. 9/48 werkpakketten, 16% formeel gewogen. Fase 2 gestart: [herstelcontractpoort](../phase-2.md), karakterisatieproeven toegevoegd, CI nog open; geen WP2 afgerond. Fase 3–9 niet gestart. Geen merge/publicatieautorisatie. Open: centrale herstelbeslissing, causaliteit, privacyverwijdering, primaire TMDB-voorwaarden, runtimeprovider, prestatiegrenzen.
D11 geaccepteerd; PWA-Core D28 v1.7.0 gepubliceerd en immutable; appkandidaat 0.2.0 pin en opt-in geïntegreerd op ontwikkelbranch. CI nog open. WP2.1–2.6 in uitvoering; geen WP2 formeel afgerond, 16% totaal geaccepteerd.

Core-integratie v0.2.0 onafhankelijk groen (24/24). WP2.1/2.2 implementatiekandidaat v0.3.0, schema en identiteit; nieuwe CI open. Fase 2 nog niet geaccepteerd.

WP2.1/2.2 technisch groen 57/57; WP2.3 kandidaat v0.4.0, CI open. 11/48 technisch, 9/48 formeel, 16% gewogen formeel. Geen fase-2-acceptatie.

WP2.3 technisch groen 66/66. WP2.4 kandidaat 0.5.0; CI open. 12/48 technisch, 9/48 formeel, 16% gewogen formeel.

WP2.4 technisch groen 80/80. WP2.5 kandidaat 0.6.0; CI open. 13/48 technisch, 9/48 formeel, 16% gewogen formeel.

WP2.5 technisch groen 90/90. WP2.6a kandidaat 0.7.0; verplichte historievalidatie en herstelproeven, CI open. 14/48 technisch, 9/48 formeel, 16% gewogen formeel. Fase 2 nog niet geaccepteerd.

WP2.6a groen 100/100. D12 geaccepteerd; WP2.6b v0.8.0 tussenkandidaat, CI open. Core-shell en credential-beleid afzonderlijk te beoordelen. 14/48 technisch, 9/48 formeel, 16% gewogen formeel. Geen fase-2-acceptatie.

WP2.6b groen 108/108. Core 1.8.0 officieel gepubliceerd en immutable; WP2.6c v0.9.0 kandidaat met actief D12-herstel, CI open. 14/48 technisch, 9/48 formeel, 16% gewogen formeel. Geen fase-2-acceptatie.

WP2.6c groen 108/108. WP2.6d v0.10.0 kandidaat, CI open. 14/48 technisch, 9/48 formeel, 16% gewogen formeel. Fase 2 nog open.

WP2.6d groen 116/116. WP2.6e v0.11.0 kandidaat, CI open; D14 privacygrenzen voorgesteld. 14/48 technisch, 9/48 formeel, 16% gewogen formeel. Fase 2 nog open.

Fase 2 en D14 formeel geaccepteerd op d8712db94b685fab498fdc21009831499739f0f7, CI 47308911838, 118/118. 15/48 formeel, 32% gewogen. Fase 3 gestart: v0.12.0 kandidaat WP3.1/3.2 en eerste WP3.3/3.4-bediening, CI open. Geen fase-3-acceptatie.

Fase 3: 0.12.0 CI 47310624778 124/124 Node en film-CRUD browser groen; upgradeproef rood. Tussenkandidaat 0.13.0: WP3.3–3.5 verder uitgewerkt; upgradeproef gesynchroniseerd met werkelijk einde lock en reload, diagnose toegevoegd. Onafhankelijke CI open. 15/48 formeel, 32% gewogen; geen nieuwe WP formeel of volledig technisch geaccepteerd.

Fase 3: 0.13.0 exact ef4f1390dacb06f1bf763cdb6550272a51964957 groen, CI 47311960382, 126/126 Node en twee browserproeven. WP3.1/3.2 technisch gereed; 17/48 technisch, 15/48 formeel, 36,8% technisch en 32% formeel gewogen. 0.14.0 kandidaat voor aanvullende WP3.3–3.5; nieuwe CI open.

Fase 3: 0.14.0 exact 61070f28462f08b4fb1e7fdaf4ac6fdd7d611a11 groen, CI 47313279325, 129/129 Node en twee browserproeven. 0.15.0 kandidaat WP3.3/3.4 met exacte tijdcorrectie en facet-aantallen; CI open. WP3.5 resterend collectiebeheer op collectieniveau, grens fase 5 voor externe provider. Formeel 15/48 en 32%.

Fase 3: 0.15.0 exact f51db1160f8e8880cf190491d197cd1053a53018 groen, CI 47313967032, 131/131 Node, twee browserproeven. 19/48 technisch, 41,6% gewogen technisch, 15/48 formeel, 32% formeel. D15 geaccepteerd; 0.16.0 kandidaat voor resterende WP3.5, CI open.

Fase 3 formeel geaccepteerd op 5507c6c1e3c247de54d4ed007a7fac116912651d, CI 47316765084 (136/136 Node, beide Chromiumstappen), inclusief vastgelegde beperkingen. 20/48 technisch en formeel, 44% gewogen. Fase 4 gestart op expliciete opdracht. 0.17.0 eerste kandidaat WP4.1/4.2 en deel WP4.3/4.5; onafhankelijke CI open. Geen merge/publicatie.

0.17.0 eerste kandidaat: CI #22 145/145 Node, browser rood op bestaande Bibliotheek-kop, upgrade overgeslagen. Kop hersteld, nieuwe CI open; geen extra volledig technisch gereed verklaarde WP.

Fase 4: 0.17.0 exact 31b2d15fab32124267bd9629b5f7f8a630657b66 groen, CI 47320171986, 145/145 Node en beide Chromiumstappen. WP4.2 technisch gereed: 21/48, 46,4% technisch; 20/48, 44% formeel. D16 geaccepteerd; 0.18.0 kandidaat voor catalogusvolledigheid en kijkrondeovergangen, CI open.

0.18.0 exact 5d5bce78666f69e1f9c9179a7db83ad1e908a244 groen, CI 47322493887, 149/149 Node en beide Chromiumstappen. D16 volledigheid en kijkrondeovergangen technisch bewezen binnen scope. 0.19.0 kandidaat voor cataloguscorrecties, expliciete legacy-observatie, details, collecties en regressie. Geen formele fase-4-acceptatie; onafhankelijke CI open.

Fase 4 formeel geaccepteerd door opdrachtgever op 78c1f58562ca5de0a5bf18bdf623f1a4c2aeac62, inclusief [CI #25](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47323312152) 153/153 Node en beide Chromiumstappen en [beperkingen](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7409855182). 25/48 technisch en formeel, 56% gewogen. Fase 5 expliciet gestart; WP5.1 documentaire analyse verricht, licentiepoort en Core-settingscontract blokkeren runtimeactivering; D17 open. Geen extra WP volledig technisch gereed. Documentatie-only, versie 0.19.0 blijft, geen nieuwe volledige CI nodig. Geen merge/publicatie.

D17 expliciet geaccepteerd door opdrachtgever. Core D31 kandidaat `254b72dab9daff88b466f58c81d36fbfe21a57a6` in [PR #80](https://github.com/Gertjun/PWA-Core/pull/80), [CI #473](https://github.com/Gertjun/PWA-Core/actions/runs/47325544428) 230/230 Node en Chromium groen. Parallelle D30/#79 eveneens 1.9.0; integratie en afzonderlijke autorisatie vereist, geen Core-pinwijziging. 0.20.0 synthetische adapterkandidaat WP5.2–5.5, onafhankelijke CI open. WP5.1 live licentie/privacy, Core-release/pin, daadwerkelijke provider/CORS en UI-integratie open. Geen volledige nieuwe WP, 56% technisch en formeel. Geen live API, merge of publicatie.

0.20.0 CI #27 47326354839: 165/166 Node; uitsluitend nieuwe testfixture gebruikte verkeerde domeinactienaam. Gecorrigeerd en extra stream-/purge-tests toegevoegd, nieuwe CI open; geen acceptatieclaim.

0.20.0 synthetische TMDB-tussenmijlpaal technisch geaccepteerd op 3ae2f8f6a9a797dc758a70d6586ece3377a5ca07, [CI #28](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47326652178) 169/169 Node en beide Chromiumstappen, [formele acceptatie](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7410561003). Core D31 PR #81, release 1.10.0 op 2134cc632d3e8c7f7ada8794d785607040f49c05, poorten 1–4 geslaagd inclusief daadwerkelijke [byteverificatie](https://github.com/Gertjun/PWA-Core/pull/81#issuecomment-7411965218). 0.21.0 integratiekandidaat op officiële 1.10.0 met app-specifieke synthetische sessiegrens en echte oude 0.20.0 upgradeproef. CI open; geen appmerge/publicatie. WP5.1–5.5 gedeeltelijk; 25/48 technisch en formeel, 56% gewogen. Geen live activering zolang primaire licentiepoort open is.

0.21.0 Core 1.10.0 integratiekandidaat formeel geaccepteerd op ddc69887b40598e076f9c47904d650a6a0a37300, [CI #29](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47338408332) 172/172 Node en beide Chromiumstappen. 0.22.0 handmatige kijkdiensten en provideronafhankelijke interface (WP5.4 deels), nieuwe CI open; Core ongewijzigd, licentiepoort gesloten, geen nieuwe volledige WP: 25/48 technisch en formeel, 56% gewogen. Geen appmerge/publicatie.

0.22.0 CI #30: 180/180 Node, browser rood wegens dubbele dialogacceptatie in nieuwe test; testfixture gecorrigeerd, nieuwe CI open.

0.22.0 CI #31: 180/180 Node, browser rood wegens ambigue fixtureselector na filterwissen; selectie op exacte film-UUID, nieuwe CI open.

0.22.0 formeel geaccepteerd op 270850928e561ee2d767469105115adc0febe046, [CI #32](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47340163399), 180/180 Node en beide Chromiumstappen. 0.23.0 fictieve zoek-/detail-/regio-/seizoen-/afleveringsweergave in afzonderlijk lokaal voorbeeld, CI open. Geen echte provider, geen kluis-/devicewrites, Core ongewijzigd. Licentiepoort gesloten; 25/48 volledig technisch en formeel, 56% gewogen; geen appmerge/publicatie.

0.23.0 CI #33: 185/185 Node; eerste browserproef rood door fout bij het renderen van zoekresultaten. Lokale DOM-arrayafhandeling gecorrigeerd, nieuwe CI open; geen acceptatieclaim.

0.23.0 formeel geaccepteerd op 08bbb30d9424dfda0b99bfc1fbaee44e506a5379, [CI #34](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47342059449), 185/185 Node en beide Chromiumstappen. Expliciete parallelle start fase 6, fase 5 blijft formeel open en licentiepoort gesloten. 0.24.0 statistische basis en eerste analyses kandidaat, CI open. WP6.1 ter technische validatie, WP6.2–6.5 gedeeltelijk; nog geen nieuwe volledige WP geclaimd tot groen bewijs. 25/48 technisch en formeel (56% gewogen) vóór CI. Geen merge/publicatie.

0.24.0 CI #35: 192/193 Node, nieuwe referentiefixture met extra titleId bij addEpisode gecorrigeerd; extra browserreferentie 123 min/2001, nieuwe CI open.

WP6.1/0.24.0 formeel geaccepteerd op 44558bea0f8f0ca912e2e65bed4e3b83fffc1ea9, [CI #36](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47344017869) 193/193 Node en beide Chromiumstappen. 26/48 volledig technisch en formeel (58% gewogen). 0.25.0 WP6.2–6.5 kandidaat, CI open: brutostromen/leeftijd, kijkgedrag, rondescores, jaarvergelijking, dashboard en geschiedenis. Geen nieuw volledig WP geclaimd vóór CI. Fase 5 formeel open, licentiepoort gesloten, fase 7 niet gestart. Geen appmerge/publicatie.

Fase 6/0.25.0 formeel geaccepteerd op b4622431c39f417dce198b360fa52ee97d50214e, [CI #37](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47345789418) 202/202 Node en beide Chromiumstappen. 30/48 volledig technisch en formeel (66% gewogen). Fase 7 parallel geautoriseerd, 0.26.0 WP7.1 en JSON-deel WP7.3 kandidaat, CI open. CSV en integrale portabiliteit open. Fase 5 formeel open, licentiepoort gesloten, geen appmerge/publicatie.

0.26.0 CI #38: 210/211 Node, synthetische ledgerfixture acknowledged gecorrigeerd conform schema, nieuwe CI open.

0.26.0/WP7.1 en JSON-deel WP7.3 formeel geaccepteerd op 78e6cb27c1ca8cfa2d0212807a99021cfcf91e4d, [CI #39](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47348235033) 211/211 Node en beide Chromiumstappen. 31/48 volledig technisch en formeel (68% gewogen). 0.27.0 WP7.2–7.4 kandidaat: CSV-mapping/duplicaten, atomaire import, importcheckpoint, integrale portabiliteit. CI open; fase 5 formeel open, licentiepoort gesloten, fase 8 niet gestart. Geen merge/publicatie.

0.27.0 CI #40: 219/219 Node; eerste browserproef rood bij gesloten herstel-disclosure. Bedieningsfixture gecorrigeerd, nieuwe CI open.

Fase 7/0.27.0 formeel geaccepteerd op 68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429, [CI #41](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47350504810), 219/219 Node en beide Chromiumstappen. 34/48 volledig technisch en formeel (74% gewogen). Fase 8 parallel geautoriseerd; 0.28.0 eerste UX/contrast/privacykandidaat in CI, geen nieuwe volledige WP geclaimd vóór CI. Fase 5 formeel open, licentiepoort gesloten, fase 9 niet gestart. Geen merge/publicatie.

0.28.0 CI #42: 219/219 Node, browser rood bij keyboardopening na zoekveld. Dubbele queryrender op blur weggenomen; focusasserties aangescherpt. Nieuwe CI open.

0.28.0 WP8.1 formeel geaccepteerd op 757f1c6699a3196c332c003f56123cd350355e36, [CI #43](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47352945870) 219/219 Node en beide Chromiumstappen, 35/48 volledig technisch en formeel (75,5% gewogen). 0.29.0 schaalproef/indexen/paginering/aanvullende privacy kandidaat, CI open. WP8.2–8.4 niet volledig geclaimd. Fase 5 formeel open, licentiepoort gesloten, fase 9 niet gestart. Geen merge/publicatie.

0.29.0 CI #44: testjob 221/221 Node en beide Chromiumstappen success, performancejob failure. 13 gepaarde digests gelijk; 3 alleen kandidaat afgerond; 5 beide timeout. Normale audit +23% te beoordelen; normale encrypted envelop 29.994.916 bytes, grote plaintext 112.479.943 bytes. Opslagafhankelijkheid centrale D33 PR #83 (nog niet released); geen lokale Corefork. 0.30.0 één audit/lineaire keten, filled-library/timer/systeemthema en echte quota-karakterisering kandidaat. 35/48 volledig technisch en formeel (75,5% gewogen); WP8.2–8.4 open, fase 5 open, geen fase 9/merge/publicatie.

0.30.0 CI #45 op de576646b1243ef591e65819fcc154468dc0c220: 222/222 Node; nieuwe browserproeven gevulde bibliotheek, systeemcontrast en virtuele importexpiry groen, quotastatusassertie rood, upgrade overgeslagen. Bekende generieke Core 1.10.0-diagnosefout centraal D33. Test-only vervolg voorbereid met afzonderlijke write/flush/cause/revisie-asserties, alle eerdere duurzame opslagcontroles behouden; statusfout expliciet gekarakteriseerd, geen positieve quota-/capaciteitacceptatie. Performancejob #45 nog lopend bij voorbereiding; afzonderlijke werkbranch, geen nieuwe CI tot bundeling. 35/48 volledig technisch en formeel (75,5% gewogen); fase 5 open, WP8.2–8.4 open, fase 9 niet gestart. Geen merge/publicatie/Corewijziging.

CI #45 volledig afgerond: performance rood, 13 gepaarde identieke digests, 4 kandidaat-only voltooid, 4 beide timeout; normale jaaranalyse -80,3%, kleine sync +21,3% te beoordelen. 0.31.0 kandidaat: eerdere quota-testbundel, vermijd dubbele structurele vaultcontrole, recordgewijze snapshotgelijkheid en diagnostiek bij ongewijzigde benchmarkdeadline. Nieuwe onafhankelijke CI vereist, 35/48 volledig technisch en formeel (75,5% gewogen). WP8.2–8.4 open, D33-afhankelijkheid, fase 5 open, geen fase 9/merge/publicatie.

0.31.0 CI #46 op 0aad860c6caab05fe5d69b2d925473dbd0680438: 224/224 Node, beide Chromiumstappen groen, legacy quota-behoud bevestigd; correcte statusmelding en capaciteit open. Performance 13 gepaarde gelijke digests, 4 kandidaat-only, 4 beide timeout, geen >10% gepaarde regressie. WP8.2 en WP8.4 technisch ter acceptatie binnen synthetische scope (37/48 technisch, 78,5% gewogen; 35/48 formeel, 75,5%); fysieke praktijkpoort blijft. 0.32.0 kandidaat: positieve JSON-gelijkheid + originele fallback, vermijd redundant benchmarkbewijs-hashwerk zonder criteria-aanpassing, extra fasemarkers. WP8.3 open, D33 niet released; geen fase 8-eindacceptatie, fase 9, merge of publicatie.

WP8.2/WP8.4 formeel geaccepteerd exact 0aad860c6caab05fe5d69b2d925473dbd0680438, tree dba5eaa21b58d5a028933cd58d4e4a82aec827a2, CI #46, [acceptatie](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7419822238). 37/48 technisch en formeel, 78,5% gewogen, fase 8 75% beide. CI #47 0.32.0 functionele job groen 225/225 Node en beide Chromiumstappen; 18/21 kandidaatmetingen, grote merge voltooid, drie timeouts. 0.33.0 kandidaat behoud criteria, private read-only merge-inputs en chunked bewijsdigest. D33 open; harde single-file transportgrens en persoonlijke JSON-grenzen gedocumenteerd, centraal ontwerpbesluit vereist vóór transportwijziging. WP8.3/fase 5 open; geen fase 9/merge/publicatie.

CI #48 0.33.0: 227/227 Node, beide Chromiumstappen groen, 18/21 kandidaatmetingen, 13 gepaarde hashes gelijk. Grote envelop daadwerkelijk 149.973.584 bytes, remote 149.974.248; drie timeouts. 0.34.0 kandidaat strikte validation micro-optimalisatie, hookdiagnostiek en >1 MiB Blob-fallbackregressie. Centraal transportvoorstel uitgewerkt ter autorisatie, geen Corewijziging. D33 en R04 open. 37/48 technisch/formeel 78,5%; fase 8 75% beide, fase 5 open, geen fase 9/merge/publicatie.

CI #49 0.34.0: 230/230 Node en beide Chromiumstappen, >1 MiB mock Blob-fallback groen; 18/21 schaalproeven, drie timeouts, 13 gepaarde hashes gelijk. Centrale ontwerpautorisatie geregistreerd in PWA-Core concept-PR #84, exact 1edc314d9f942009c71f973d3dbae3673e6720d5, docs-only, review en ontwerpacceptatie open. 0.35.0 kandidaat expliciete bestaande JSON-grenzen en exacte grensproeven; nieuwe CI vereist. D33 en R04 open. 37/48 technisch/formeel 78,5%, fase 8 75% beide, fase 5 open, geen fase 9/merge/publicatie.

CI #50 0.35.0: 231/231 Node, beide Chromiumstappen, exacte persoonlijke JSON-grensproef groen; 18/21 schaalproeven, 13 gepaarde digests gelijk, drie timeouts. Core T0 bronreview #84 F01 legacy blokkeert universele claim, F02–F04 aangescherpt, geen onafhankelijke reviewer/ontwerpacceptatie. App test-only kandidaat bestaande validated 1.10.0 onbekende transportmarker sync en setup/key import, geen runtimewijziging of multipartimplementatie; nieuwe CI vereist. 37/48 technisch/formeel 78,5%; fase 8 75%, fase 5 open, geen fase 9/merge/publicatie.

CI #51 0.35.0 test-only: 233/233 Node, beide Chromiumstappen, zeven validated markergevallen groen; 18/21 schaalproeven, 13 gepaarde digests gelijk, drie timeouts. 0.36.0 kandidaat auditlokale indices en negatieve no-validator F01-karakterisering (synthetische geïnjecteerde metadata, geen acceptatie), nieuwe CI vereist. D33/F01/R04 open, 37/48 technisch/formeel 78,5%, fase 8 75%, fase 5 open, geen fase 9/merge/publicatie.


CI #52 0.36.0 op 5d804391f7a737df4e502690a0c115492c6d6615, tree 46e24f0ee1a84379f604e3086ef412e8e8bd4b56: [CI](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47430349485) 236/236 Node en beide Chromiumstappen groen; beide F01 negatieve karakteriseringen bevestigen beperking (same-SHA met geïnjecteerde metadata). Performance rood 18/21, 13 gepaarde gelijke digests, normale audit +17,02% review open, drie timeouts. D33 M3e groen maar nog geen release, multipart AC4 FAIL. 37/48 technisch/formeel 78,5%; fase 8 75%. Geen nieuwe acceptatie, fase 5 open, geen fase 9, merge of publicatie. Vervolg eerst gerichte auditregressiediagnose, zie fase 8.

Auditdiagnose en integrale CI op c86b84eb61a934949d42f928f097c66432f5c789: 27 diagnostische samples groen, 236/236 Node, 18/21 performance; auditregressie niet gereproduceerd, drie timeouts blijven. Zie fase 8 voor bewijs. 37/48, 78,5%, fase 8 75%.

0.37.0-kandidaat voor WP8.3 met structurele validatieoptimalisatie, aanvullende negatieve regressie en D33-integratievoorwaarden. Synthetische lokale Node-run 237/237 groen. Zie fase 8 voor diagnose en Core-afhankelijkheden. Exacte onafhankelijke integrale validatie blijft vereist. 37/48 technisch en formeel, 78,5% totaal en fase 8 75%.

## WP8.3 – v0.38.0

De runtimebasis blijft v0.38.0 op `299177c9368d46a50fc2227d41e7ac635bda5ad9`. De nieuwste diagnose draait op testcommit `f992e4e6a7cd1eea0d0fac4af32e33c9b7633edf` (tree `9098f171ea6bc2884db8c89ea9612de065c4952e`). [CI #58](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47519219469) bevestigt 238/238 Node en beide Chromium-proeven. De performancejob bleef rood met 18/21 scenario’s en 13 gelijke gepaarde digests. Normale mock-sync kwam op 2/3 complete samples, grote unlock op 1/3 en grote mock-sync op 0/3 binnen 45 s per proces. De [auditdiagnose](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47519219478) bevestigt gelijke digests voor de gecontroleerde geldige en negatieve gevallen.

| Scope | Technisch | Formeel |
|---|---|---|
| WP8.3 | Functionele kandidaat groen, performance, capaciteit en herstelpoorten open | Open |
| Fase 8 | 75% | 75%, WP8.1/8.2/8.4 binnen synthetische scope |
| Totaal | 37/48, 78,5% gewogen | 37/48, 78,5% gewogen |

Zie [fase 8](../phase-8.md) voor de kandidaat en [D33-integratievoorbereiding](../phase-8/d33-integration.md) voor de afzonderlijke afhankelijkheden.

## Actuele stand WP8.3 – v0.39.0

v0.39.0 op `a1dbb03732c3fa1ea6bb9c73d85cf025e8c0d009`, tree `dacb43cb3bf95a2a4f0c653fe6b7bf3cbeb7b4db`: [CI #61](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47626834815) bevestigt 239/239 Node en beide Chromium-proeven. De schaaljob is rood met 19/21 volledige scenario’s, 13 gelijke gepaarde digests en geen gepaarde regressie boven 10%. Normale mock-sync: 3/3 volledige samples, mediaan 9,85 s operatietijd. Grote unlock: 2/3 en grote mock-sync: 0/3 binnen de bestaande procesgrens van 45 s. WP8.3 blijft technisch en formeel open.

Fase 8 staat technisch en formeel op 75%. Het programma staat technisch en formeel op 37/48 werkpakketten en 78,5% gewogen. Zie de [fase-8-validatie](../phase-8.md).


7 december 2026 — [AUD-C02/C04/N01 overdracht en eigenaarreview](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7483629933): exclusieve Films-schrijver A-FILMS-CHAT-20261207-1429-01 op basis `33713dc1ce58cda89af21946392e7a5571f486eb` / tree `d09ebd3cbf8ea189591d9a34c908267fa5b36c4e`. 37/48 = 77,1% ongewogen; 78,5% gewogen op basis DEVELOPMENT-PLAN (fasegewichten 8/8/16/12/12/12/10/8/6/8 en afgeronde aantallen 4/5/6/5/5/0/5/4/3/0); geen herweging. Centrale kandidaatvergeleken met live Films-instructies en lokale bronnen, aanvullingen/risico's in PR-comment; geen nieuwe norm. [WP8.3 D33-dossier](../phase-8/d33-integration.md): ruwe CI #61 logs herlezen (239/239 Node, performance 19/21), grote sync stopt na migrate bij 41,624 s, grote unlock derde create bij 44,488 s; geen nieuwe runtime-/benchmarkclaim. D33 284cf0da389004fefba2907c3d338ca3c3449f16 / cd0be98bd6d345bfc5ab72b193e9449cefdecf27, CI 47830794405 groen 246/246, geïsoleerde idle/offlineproef; normale IndexedDB-entry nog geblokkeerd, manifest unreleased. Vijf toekomstige precachepaden en idle-/privacyproeven voorbereid. Geen app-only runtimepatch, geen nieuwe CI voor docs-only. Fase 8 75%, totaal 78,5% technisch/formele voortgang; WP8.3/fase 5 open, geen fase 9, Core-pinwijziging, merge of publicatie.


7 december 2026 — vervolgbundel WP8.3: [appcontextcontract en WP5b-broncontrole](../phase-8/d33-integration.md). Huidige D33-context biedt nog geen screen/go/confirm/toast/openSettings; geïsoleerde bronmodelproef bevestigt fallback zonder screen, geen browser-/opslagacceptatie. Concrete integratieproeven uitgewerkt voor navigatie, bevestigingssemantiek, duurzame write/render/status, preview/sessie en backup. WP5b-toepassing opnieuw vergeleken: 127/127 niet-Markdownblobs identiek, uitsluitend AGENTS.md gewijzigd, oorspronkelijke tekst behouden; foutieve WP5b-treeverwijzing administratief gecorrigeerd naar `e76d28edcc8534b6ff68e09755663a4d4a8d8a5f`. Onafhankelijke WP5b-review blijft open. Geen runtimewijziging of nieuwe CI. D33/multipart ongewijzigd, fase 8 75%, totaal 78,5% technisch en formeel. Geen fase 9, release of merge.


9 december 2026 — Hercontrole 9 december: [CI #62](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48273872294) op docs-head `25d42f866a1df9ba15127292a537ac49eeaa0a76` bevestigt 239/239 Node en beide Chromium-proeven; performance rood, 18/21 volledige scenario’s, 13 gelijke gepaarde digests, 5 kandidaat-only, kleine unlock +39,82% (review open), normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Runtime v0.39.0 ongewijzigd; geen causale regressieclaim tussen runners. Zie fase-8-dossier. Schrijfrecht terug aan A-FILMS-CHAT-20261207-1429-01 ([overdracht](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7546943378)). D33 UI-context nu bronmatig aanwezig; normale entry en release nog gesloten; settings:open/duurzame update-render nader te toetsen. WP5b formeel geaccepteerd; geen heropening. Fase 8 75%, totaal 78,5%, geen wijziging acceptatiepoorten.

9 december 2026 — WP8.3 0.40.0 ontwikkelkandidaat: Nieuwe app-eigen runtimekandidaat v0.40.0: uitsluitend audit-lokaal bewezen volledige lineaire ouderketens, oorspronkelijke DAG-fallback, volledige structurele validatie en bestaande causale checks behouden. Geen hergebruik tussen audits/revisies. Echte Node 22.16.0 gerichte moduleproeven 4/4 (3.072 graafconfiguraties; 110.592 precedes- en 98.304 maxima-vergelijkingen in de exhaustieve matrix). Exacte nieuwe integratieproeven in geïsoleerde bronbundel 4/4 op basis en kandidaat; eerdere afzonderlijke volledige audit-/vaultvalidator-differentiaalcontrole 35/35 gelijk. Geen volledige lokale checkout/Node-suite/Chromium of integrale performanceacceptatie; verplichte exacte kandidaat-CI open. Zie fase-8-dossier. Laatste onafhankelijke Films-meting vóór deze kandidaat: [CI #63](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48276766894), head f4429fb71461b95ce0fd697022c4dfab976eb023, job 148208456494 success (239/239 Node en beide Chromium-proeven), job 148208457003 failure. 18/21 volledig, 13 gepaarde digests gelijk; normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Kleine unlock 182,40 → 166,68 ms (−8,62%); eerdere regressie niet gereproduceerd, geen causale verklaring. Geen medianen voor onvoltooide scenario's. Fase 8 75%, totaal 37/48 en 78,5% gewogen technisch en formeel; geen nieuwe acceptatie, fase 5 open, providerpoort gesloten, fase 9 niet geautoriseerd. [Fase-8-dossier](../phase-8.md).

9 december 2026 — D18 geaccepteerd op 9 december 2026 ([besluit](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7557430265)). Nieuwe test-only benchmarkkandidaat met 45/120/300 s workerwatchdogs en afzonderlijke operatiedoelen, dezelfde oorspronkelijke datasets, baseline v0.27.0, drie samples, integriteitschecks en 3072 MiB heap; performancejobbudget 60 min wegens maximaal 53,5 min totale workerwatchdogs. Volledige onafhankelijke kandidaat-CI open. Runtime/cache v0.40.0, Core v1.10.0 ongewijzigd. Laatste runtime-CI 48327735335: functioneel 247/247 + beide Chromium groen, schaal 18/21, 13 gelijke gepaarde digests, kleine unlock +17,60% review-open; historisch 45s-resultaat blijft FAIL. WP8.3, D33, remote multipart en fysieke capaciteit afzonderlijk open. [D18-contract](../phase-8/performance-policy.md). A-FILMS-CHAT-20261207-1429-01; geen nieuw afgerond WP, fase 5 open, fase 8 75%, totaal 78,5%, geen fase 9.
