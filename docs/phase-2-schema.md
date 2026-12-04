# WP2.1 / WP2.2 — domeincontract, v0.3.0
Schema 1, stage domain, appId films-series-backlog. Enige legacyvorm strikt lege foundation (schema 1); migreert zonder fictieve events, met behoud Core-metadata. Oude 0.2.0-validator weigert domeinvorm. Nieuwe kluis begint met twaalf lege collecties. Geen schema-upgrade naar een gepubliceerde productiekluis.
| Collectie | Contract |
|---|---|
| mediaTitles | movie/series; titel, status, favoriet, prioriteit 0–5, notities, provider-ID's, removedAt (logische verwijdering) |
| seasons / episodes | FK titel/season, uniek nummer per ouder, specials, optionele label, dag en runtime |
| watchCycles | unieke ronde per titel, maximaal één actieve ronde; start/einde optioneel |
| watchRecords | titel/ronde/episode consistent; film zonder episode; werkelijke/schatting/onbekende duur, dienst, voided |
| ratings | unieke titel/ronde, 0–10 per 0,5 of null |
| collections / collectionMembers | unieke titel per collectie |
| streamingServices | naam, regio, abonnement |
| events | immutable recordtijd, versie/type, causale ouders, aggregate/entity/ronde, effectieve tijd met precisie, bron, typegebonden minimale payload |
| historyCheckpoints / historyConflicts | expliciete dekking en reden; conflictidentiteit en gekoppeld resolutie-event |
Alle records: globale unieke lowercase UUID v4; createdAt/updatedAt gehele epoch-ms, immutable events/checkpoints gelijk. Externe IDs secundair, uniek per type/provider/value; geen provider-cache of tokens. Dagvalidatie echte kalenderdag; zone syntactisch, echte TZ/DST-reconstructie WP2.5. UTC-instant canonieke ISO ms; onbekend null. Ouderreferenties en cycli fail-closed met iteratieve DAG-controle. Geen kloksortering als causale waarheid. Event-payload structureel; replay, correctieketen, historie/dekking, conflictoplossing en domeintransities zijn nog niet geaccepteerd.
## Tijdelijke veiligheidsgrens
Afwijkende domeinsnapshots worden vóór install/PUT afgewezen, ook lege versus gevulde. Alleen gelijkwaardige domeinsnapshots (key/recordvolgorde genegeerd) en migratie van lege foundation toegestaan. Geen automatische LWW. Geen fysieke tombstones of niet-lege deletion ledger toegestaan; titelverwijdering voorlopig alleen logische status. Dit is een bewuste tijdelijke beperking totdat WP2.3–2.6 veilige projecties, causale conflicten, verwijder-/privacybeleid en herstel hebben bewezen. Ook incomplete ouders en dubbele actieve rondes worden voorlopig geweigerd, niet stil opgelost. Geen UI voor nieuwe records; geen productiegegevens. Volledige metadata/licentie en detailvelden worden volgens fase 3–5 uitgebreid, niet als ongevalideerde open velden.
