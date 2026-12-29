# Fase 2 – gegevensmodel en historie: contractpoort
Fase 1 formeel geaccepteerd door opdrachtgever op b22760b9f2449b79f36c497b7e0c1d3682483c81, inclusief [CI 47223897540](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47223897540), 15/15 Node, Chromium offline, beperkingen. Geen merge/publicatie. Core-pin v1.6.0 blijft ongewijzigd.

## Vroege risicoanalyse WP2.4/WP2.6
Inspectie van de officiële vendored js/core/vault-factory.js, js/core/sync-factory.js, js/core/deletions.js en shell.js bevestigt een contractgat voor onveranderlijke historie. restoreBackup gebruikt reconcileBackup(backup, current), met alleen verwijderadministratie uit current. planValidatedSync gebruikt bij force reconcileBackup(prepared, raw), bij clean download reconcileBackup(migrated, prepared), bij dirty merge reconcileData met app.merge. De opt-in validator krijgt uitsluitend een geïsoleerde payload, niet de vorige of andere snapshot. Een geldige oudere eventprefix is op zichzelf niet ongeldig. shell-migratie na restore komt te laat om verdwenen historie te vergelijken. App.merge wordt alleen op dirty merge gegarandeerd aangeroepen. Bron: [Core v1.6.0 vault](https://github.com/Gertjun/PWA-Core/blob/3cddf39ff1e145e9b6134449ab55f199d6a1c259/js/core/vault-factory.js).

Vier synthetische karakterisatieproeven in tests/history-core-characterization.test.js reproduceren lokale restore, forceplan, clean downloadplan en dirty merge als controle. Een groene karakterisatie bewijst juist de beschreven beperking, niet veilige historie. Geen werkelijke SyncData of productiegegevens. CI-bewijs nog vereist. Force/clean worden op pure planningsroute getoetst, geen PUT. Definitieve negatieve acceptatietests na contractbesluit.

## Voorgestelde centrale oplossing (besluit vereist)
Centrale opt-in, synchrone deterministische app-reconciliatie bij vervangende operaties met geïsoleerde huidige en inkomende snapshots en expliciete context (restore, force, download; relevante import/adopt/reload-routes afzonderlijk inventariseren). Behoud bestaande Core-deletion-ledger, schema-gates, revisiecontrole, crypto, persist, fail-closed validator en backward compatibility voor apps zonder hook. Geen nieuwe opslaglaag. Ontwerp de precieze API in PWA-Core; geen Core-wijziging vanuit deze app.
- Normale download: geen verlies van reeds bekende immutable events; conflict/gat expliciet, geen stilzwijgende overwriting.
- Restore: behoud historie waar geldig; herstel van actuele staat als expliciete nieuwe herstelbeslissing/checkpoint, niet als herschrijven van oude events. Bij onverenigbare historie herstel weigeren vóór wijziging of expliciete afzonderlijke recovery met bewezen dekking.
- Force sync: geen remote-only events stilzwijgend verwijderen; behoud of blokkeer vóór PUT.
- Fresh install zonder bekende oude snapshot kan externe rollback niet zelfstandig aantonen; geen garantie op wereldwijde volledigheid.
- Privacyverwijdering afzonderlijk ontwerpen; append-only geen absolute bewaarplicht of tamper-proof auditclaim.

Alternatieven: uitsluitend app.merge (onvoldoende, bypass); stateful validator (schendt deterministisch contract, unlock/restore niet betrouwbaar); aparte syncfile (afgewezen architectuur); uitschakelen herstel/sync (niet in lijn met functioneel ontwerp). Voorkeur centrale opt-in hook, afzonderlijke Core-PR en officiële release pas na toestemming. Bestaande apps behouden gedrag tenzij opt-in; referentie voor Games WP6.10 en Project Tracker.

## Fase-2-contractuitwerking
WP2.1/2.2: schema 1 domeinvorm, appId, stage; migratie alleen van lege expliciete foundation-vorm. Stabiele UUID's; titels, seizoenen, episodes, kijkrondes, kijkrecords, ratings, collecties/diensten, events/checkpoints/conflicten; Core-metadata apart. Geen gegevensmodelcode in deze karakterisatiebundel. Nieuw schema/validator moet beide toegestane migratievormen testen, oude foundation-client weigert domeinvorm. Geen generieke wijzigingen zonder centrale beslissing.
WP2.3–2.5: één domeinmutator, causale eventidentiteit, deterministische union, conflict/gat en projecties; definitieve semantiek na herstelcontract. WP2.6: bewijs voor local restore/force/clean/dirty en oude client; opslagfouten en privacy. Geen fase-2-acceptatie zolang herstelpoort open is.

Status: broninspectie en karakterisatiekandidaat gereed; geen WP2 formeel afgerond. Fase 0/1 geaccepteerd 16% totaal. Geen domeinfunctionaliteit, geen wijziging aan Core, andere repos, main of instellingen.

## D11 geaccepteerd; officiële Core 1.7.0 geïntegreerd
D11 is door opdrachtgever geaccepteerd; centraal D28, [PR #76](https://github.com/Gertjun/PWA-Core/pull/76), releasekandidaat 09fc37fe4d264cffeb2605117a01d2d26a1dba0b, merge/tag ae50b0827de2b474084a824dc7107e8eaf515b57. [Release](https://github.com/Gertjun/PWA-Core/releases/tag/v1.7.0) immutable true, [release CI](https://github.com/Gertjun/PWA-Core/actions/runs/47280027507) groen, 219/219 Node en 21 SHA-256. ZIP 80913 bytes, API-digest 4e393abeaff7d19d8c3aa12fd84acbfdd635fc8f986b773b35663dbdc645cde7; checksumasset 86 bytes, API-digest 236c5ae1840c46b6185ce7078a6a4c373f30dc461513628f507f814ccd3de58c. Directe ZIP-download niet mogelijk (DNS); de releaseworkflow bewijst archiefopbouw en publicatie, niet een onafhankelijke byteherlezing van ZIP. Distributie uit de exacte immutable tag; manifest SHA-256 497f74680763973e73dde866d50019c81fba268420628c1e6d092da32c302fa6. App CI controleert de lokale bytes onafhankelijk. Geen wijziging aan SyncData of overige apps.
Appversie 0.2.0 en worker cache gelijk; Core opt-in aangesloten op bestaande strikt lege foundation-payload. Legacy karakterisatie behouden als no-hook regressie; synthetische integratieproeven toetsen restore/force/download/dirty en afwijzing bij ID-conflict, inclusief mock PUT en heropening. Deze proeven zijn nog geen volledige domeinacceptatie: definitieve app-reconciliatie en historieprojecties volgen in WP2.1–2.6. Geen publicatie, geen merge; exacte app-CI nog vereist.


## WP2.1 / WP2.2 – domeinschema en identiteit
Officiële Core-integratie op c092bfae6d182ba90f1a2e2522fe72ee1019a195, [CI 47280664660](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47280664660), 24/24 en Chromium groen. Nieuwe bundel v0.3.0: [schema en validatie](phase-2-schema.md). Strikt lege foundation migreert deterministisch naar schema 1 stage domain; twaalf collecties, UUID v4, referentiële integriteit, gevalideerde tijdvelden en minimale events. Uitdrukkelijk nog geen domeinmutaties of automatische samenvoeging van divergente snapshots. Nieuwe CI vereist.


## WP2.3 – domeinmutaties
WP2.1/2.2 technische tussenmijlpaal [CI 47285750172](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47285750172), 57/57. WP2.3 kandidaat v0.4.0, [mutatiecontract](phase-2-mutations.md), nieuwe CI vereist. WP2.4–2.6 blijven open; geen UI-mutatieroute in deze bundel.


## WP2.4 – causale synchronisatie
WP2.3 technisch groen [CI 47286365281](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47286365281), 66/66. WP2.4 kandidaat 0.5.0; [contract](phase-2-reconciliation.md). Nieuwe CI vereist. Divergente restore blijft bewust geblokkeerd tot WP2.6; geen privacyverwijdering of projectieacceptatie.


## WP2.5 – historische reconstructie
WP2.4 technisch groen [CI 47287007858](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47287007858), 80/80. WP2.5 kandidaat 0.6.0; [projectiecontract](phase-2-projections.md). Nieuwe CI vereist. WP2.6 blijft herstel-/privacy-/integrale validatiepoort.


## WP2.6a – integrale veiligheidsgrens
WP2.5 technisch groen [CI 47288493872](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47288493872), 90/90. Kandidaat 0.7.0 maakt historie-audit verplicht in de werkelijke APP-validator; structurele fixtures blijven afzonderlijk. Checkpoint-event bindt coverage/reason; ontwikkelingsevents zonder deze velden worden fail-closed geweigerd, geen productiekluis bestaat. Zie [herstelpoort](phase-2-recovery.md). WP2.6 nog open: herstelbetekenis en privacy-/tombstonebeleid vragen expliciete uitwerking. Nieuwe CI vereist.


## WP2.6b – D12 en herstelberekening
WP2.6a groen [CI 47290053975](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47290053975), 100/100. D12 geaccepteerd, v0.8.0 tussenkandidaat; herstelberekening en geïsoleerde versleutelde tests. [Core-beoordeling](phase-2-core-restore-assessment.md) open; live herstel niet geactiveerd. Geen fase-2-acceptatie.


## WP2.6c – officiële Core 1.8.0 en D12
Core D29 geaccepteerd, PR #77 gemerged, tag v1.8.0 immutable op 5feed396cb7c96a2afdd6268599d7e39b72c26d2, [release CI 47295223571](https://github.com/Gertjun/PWA-Core/actions/runs/47295223571), 228/228 en 21 checksums. ZIP API-digest a4b8c9f4037c3f686e8b477664e7d9f4742bded062024c6e157e8468bb296846; rechtstreekse download DNS-blokkade. Officiële tagbestanden en pin; app-versie 0.9.0, mergeRecovery aangesloten, correcte shell/HTML, echte APP herstel/sync en browserproeven. Nieuwe CI vereist. Privacy, bewezen herstel van dekking, complexe conflicten en upgradevalidatie blijven open.


## WP2.6d – dekking en dubbele kijkregistraties
WP2.6c groen [CI 47296168025](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47296168025), 108/108. Kandidaat 0.10.0; expliciet geobserveerd checkpoint en duplicateWatch-resolutie, [contract](phase-2-coverage-conflicts.md). Nieuwe CI vereist. Privacy/retentie, oudere-browserupgrade en finale integrale acceptatie open.


## WP2.6e – integrale kandidaat
WP2.6d groen [CI 47297596104](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47297596104), 116/116. Kandidaat 0.11.0: exacte oude browser 0.2.0 via git archive, gebruikersgestuurde SW-update, offline heropening, weigering nieuwe kluis door oude versie, twee echte vaultinstanties tegen gesimuleerde gedeelde remote, logisch verwijderen en lokaal reset. [Privacycontract D14](phase-2-privacy.md) voorgesteld, expliciete acceptatie vereist. Geen live SyncData of native passkeys; schaal/UX nog latere fase. CI open; geen faseacceptatie.

## Formele acceptatie fase 2
Opdrachtgever accepteerde D14 en fase 2 op d8712db94b685fab498fdc21009831499739f0f7, [CI 47308911838](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47308911838), 118/118, twee Chromiumproeven, inclusief beperkingen. 15/48 formeel, 32% gewogen. Fase 3 geautoriseerd; geen merge/publicatie.
