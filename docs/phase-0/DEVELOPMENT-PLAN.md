# Ontwikkelprogramma
10 fasen, 48 werkpakketten, totaal 100%. Binnen fase voorlopig gelijke WP-gewichten; formele acceptatie apart van technische voortgang. Fase 0 ontwerp geaccordeerd; exacte documentatiecontrole nog open. Werk zelfstandig binnen goedgekeurde fasen tot mijlpaal/keuze/blokkade. Geen merge, release, Pages- of visibilitywijziging zonder expliciete toestemming.

## Fase 0 – Inventarisatie en ontwerp (8%)

- WP0.1 – Repository-audit en Core-integriteit
- WP0.2 – Hergebruik en databrononderzoek
- WP0.3 – Functioneel ontwerp, architectuur en gegevensmodel
- WP0.4 – Ontwerpbesluiten, documentatie en formele acceptatie

Acceptatie: Ontwerp en documentatie geaccepteerd; geen runtimewijziging.

## Fase 1 – Technisch fundament (8%)

- WP1.1 – App-identiteit, versie, opslagisolatie
- WP1.2 – Core-integratie en configuratie
- WP1.3 – Navigatie, huisstijl en schermen
- WP1.4 – Serviceworker, CSP en offlinefundament
- WP1.5 – CI, teststructuur en nulmeting

Acceptatie: Lege installeerbare schil, unieke opslag/cache, Core-contracten; geen demo. Oude branchspecifieke CI vervangen.

## Fase 2 – Gegevensmodel en historie (16%)

- WP2.1 – Domeinschema en payloadvalidatie
- WP2.2 – Recordidentiteit en referentiële integriteit
- WP2.3 – Domeinmutaties en immutable events
- WP2.4 – Sync, causaliteit en conflicten
- WP2.5 – Reconstructie en checkpoints
- WP2.6 – Herstel-, migratie- en multi-clientcontracttests

Acceptatie: Harde poort: valide replay, offline, opslagfout, tombstones, restore en oude clients; geen fictieve historie.

## Fase 3 – Films en bibliotheek (12%)

- WP3.1 – Films CRUD
- WP3.2 – Status, prioriteiten en favorieten
- WP3.3 – Kijkregistraties, ratings, opnieuw kijken
- WP3.4 – Zoeken, filteren, sorteren
- WP3.5 – Details, collecties, duplicaatcontrole

Acceptatie: Volledige handmatige offline filmbibliotheek.

## Fase 4 – Series en kijkvoortgang (12%)

- WP4.1 – Series, seizoenen, afleveringen
- WP4.2 – Individuele en bulkregistratie
- WP4.3 – Voortgang en volgende aflevering
- WP4.4 – Kijkrondes, specials, lopende series
- WP4.5 – Correcties, details en regressie

Acceptatie: Correcte unieke voortgang, nieuwe afleveringen en correcties.

## Fase 5 – Metadata en streaming (12%)

- WP5.1 – Licentie, privacy en tokenbeheer
- WP5.2 – TMDB-adapter, zoeken en matching
- WP5.3 – Film-, seizoen-, episode- en posterverrijking
- WP5.4 – Streaming en regio
- WP5.5 – Cache, quota, offlinefallback

Acceptatie: Optionele provider na licentiepoort; handmatige kern onafhankelijk.

## Fase 6 – Analyse en statistieken (10%)

- WP6.1 – Statistische domeinfuncties
- WP6.2 – Historische backlog
- WP6.3 – Kijkgedrag, kijktijd, genres
- WP6.4 – Ratings en diensten
- WP6.5 – Jaaroverzichten en grafieken

Acceptatie: Referentiedatasets reproduceerbaar, onbekende data zichtbaar.

## Fase 7 – Import, export en herstel (8%)

- WP7.1 – Versiegebonden JSON
- WP7.2 – CSV, mapping, duplicaten
- WP7.3 – Preview en transactieve import
- WP7.4 – Back-up, restore, portabiliteit

Acceptatie: Roundtrip persoonlijk model, geen stil verlies of dubbele records.

## Fase 8 – Optimalisatie en UX (6%)

- WP8.1 – Responsive en toegankelijkheid
- WP8.2 – Thema, contrast, privacy
- WP8.3 – Performance, opslag en posters
- WP8.4 – Integrale bediening

Acceptatie: Reproduceerbare prestaties, responsief, geen kritieke regressie.

## Fase 9 – Integrale acceptatie (8%)

- WP9.1 – Security- en architectuuraudit
- WP9.2 – Onafhankelijke CI-eindvalidatie
- WP9.3 – Praktijkacceptatie en releasevoorstel
- WP9.4 – Geautoriseerde publicatie en deployment
- WP9.5 – Formele afsluiting en onderhoud

Acceptatie: Exacte kandidaat en bewijs expliciet geaccepteerd; geen publicatie zonder akkoord.

Release: SemVer, appversie los van Core; schema migraties met afwijzing nieuwere schema's, compatibiliteitsbewijs en backup; exact head/tree/CI, geautoriseerde merge en werkelijk geserveerde assets controleren. Vervolgroadmap: Trakt-import, aanvullende bron, generieke historie beoordelen voor Core/Games/Project Tracker zonder gekoppelde implementatie.
