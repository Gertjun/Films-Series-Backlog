# D15 – zelfstandig collectieaggregate

Collectie-ID blijft stabiel; nieuwe collecties krijgen een collectionCreated-event zonder naamtekst. CollectionRenamed is een marker; collectionArchiveChanged bevat alleen archived (boolean). Events hebben aggregateId = entityId = collectie-ID, geen watchCycleId, alleen ouders in dezelfde collectie. Legacy collecties zonder lifecycle-events blijven bekende huidige observatie; geen gefabriceerde oorsprong of naamgeschiedenis. Aanmaken vanuit lege kluis initialiseert de expliciete historie in dezelfde transactie. Geen vrije tekst in events. Archivering wijzigt geen films of lidmaatschappen. Actieve filters en toevoegselectie tonen uitsluitend actieve collecties; filmdetail markeert een gekoppelde gearchiveerde collectie. Lidmaatschap aanpassen en hernoemen in archief zijn geblokkeerd totdat de collectie is hersteld. Gelijktijdige onafhankelijke wijziging van lidmaatschap en archivering blijft behouden, zonder impliciete heractivering.

## Causale regels
- Naam en archiefstatus afzonderlijk beoordelen. Onafhankelijke wijzigingen combineren, divergente concurrente naam- of statuswaarden blokkeren vóór persist, geen tijdgebaseerde winnaar. Gelijke actuele naamwaarden zijn verenigbaar (geen historische tekstwaarde beschikbaar).
- Statusprojectie vereist causale statusgebeurtenissen, geldige overgangen en overeenstemmende maximale gebeurtenissen. Legacy actieve status zonder event wordt niet omgezet in verzonnen historische start.
- Geen fysieke verwijdering. D12 merge-restore houdt alle events, collectie- en lidmaatschap-ID's en actieve credentials; oude back-up mag geen archivering ongedaan maken. Bij concurrerende onverenigbare mutaties blijft de bestaande fail-closed synchronisatiemelding gelden; aparte conflictresolutie voor collecties is niet geïmplementeerd.
- Collectie-events tellen niet mee als titels of kijkmomenten. Late collectie-events op zichzelf maken een filmbacklogcheckpoint niet incompleet. Historische audit van de volledige eventgraph blijft verplicht.
- Naamduplicaatcontrole normaliseert lokale invoer inclusief archief; bestaande verschillende UUID's worden nooit samengevoegd op naam. Concurrent gemaakte collecties kunnen dezelfde naam dragen en blijven afzonderlijke records.
- Bestaande schema-1-payload zonder D15-velden/events blijft geldig; oude validator weigert nieuwe lifecycle-events. Geen Core-fork, geen productiekluis.

## Acceptatiebewijs vereist
| Controle | Bewijs |
|---|---|
| Levenscyclus, append-only, geen tekst, stabiele identiteit | Node D15 |
| Oude back-up, legacy observatie, twee takken, conflicten | Node D15 |
| Historische backlog en audit blijven correct | Node D15 + volledige regressie |
| Offline hernoemen/archiveren/herstellen en heropenen | Chromium foundation |
| Echte 0.15.0 collectiekluis naar 0.16.0, negatieve oude validator | Chromium upgrade |
| PWA-Core 1.8.0, precache, opslagisolatie | CI |

Schermontwerp: [collectiebeheer](phase-3/collection-manager.svg). Illustratie, geen screenshot of fysieke acceptatie. Fase 5 externe providers, fase 8 schaal/UX en fase 9 fysieke acceptatie blijven open. Geen live SyncData of productiegegevens.
