# Architectuur en gegevensmodel
[Architectuurdiagram](visuals/architecture.svg) · [Domeindiagram](visuals/data-model.svg).

Core v1.6.0 exact behouden. Geen frameworks, buildstap of externe runtime-CDN. App levert shellcontract (screens, schemaVersion, initialData, migrate, merge, render, getMutationTimestamp) en synchrone deterministische validator; alle mutaties via geserialiseerde Core-context. AES-GCM, passkeys/PRF met fallback, QR, lock, sync, deletion ledger, backup, navigatie, thema's, privacy via Core. Serviceworker app-eigendom: unieke scope/cache, precache verifiëren, CSP restrictief. Generieke tekorten eerst centraal beoordelen. Zelfde origin is geen harde beveiligingsgrens.

## Identiteit
Naam Films & Series Backlog, prefix films-series-backlog, SyncData-pad films-series-backlog/vault.json, eerste release 1.0.0, eerste domeinschema 1 met expliciete app-identiteit; geen demo-payload accepteren als productie. Schema-gate oudere clients en app-identiteit op alle routes testen. Voor werkelijk gebruik vastleggen; geen productiegegevens of SyncData-wijziging in fase 0/1.

## Logisch model (voorstel, uitwerking WP2.1)
UUID intern, externe IDs secundair met provider/type namespace. Recordvelden id, createdAt, updatedAt volgens Core; tombstones en ledger, stabiele paden. UTC-instant plus expliciete precisie/zone voor dagdatums.
| Collectie | Relaties en velden |
|---|---|
| mediaTitles | type movie/series, lokale titel, status, favoriet, prioriteit, notities, externe IDs; handmatige gegevens apart van bronwaarden |
| seasons | titleId, number, label, special |
| episodes | seasonId, stabiele identiteit, nummer, bekende release/runtime en provenance waar toegestaan |
| watchCycles | titleId, ronde, begin/einde, status |
| watchRecords | titleId, cycleId, episodeId indien serie, occurredAt/precision, duration/source, dienst, correctiestatus |
| ratings | titleId, optioneel cycleId, score/null |
| collections / collectionMembers | collectionId, titleId |
| streamingServices | persoonlijke dienst, regio/abonnement |
| events | immutable event-ID, versie, causaliteit, payload |
| historyCheckpoints | gecontroleerde start/herstel, dekking |
| historyConflicts | afgeleide of expliciet opgeloste conflicten, geen stille LWW |
| __pwaSync | Core-eigendom |
Externe metadata is vervangbare, begrensde cache buiten sync en back-up; duurzaam benodigde brongegevens alleen na licentietoets. Persoonlijke handmatige titel/structuur blijft offline bruikbaar. Geen onopgeloste referenties behalve expliciet historisch verwijderde entiteiten, waarvoor minimale pseudonieme identiteit/registratie bewaard kan blijven. Eén actieve ronde per titel, conflicten zichtbaar. Duplicaten alleen bewust samenvoegen, met historiebehoud. Appvalidator moet historische tombstones, toekomstige schemas, merge-output en restore behandelen.

## Modules
js/app.js, config.js, main.js, core/ (immutable); domain/{media,seasons,episodes,watch-cycles,watch-records,ratings,mutations}.js; data/{schema,validation,migrations,merge}.js; history/{events,conflicts,checkpoints,projections}.js; metadata/{provider,tmdb,cache}.js; analysis/{backlog,viewing-time,annual-report}.js; screens/{dashboard,library,detail,history,analysis}.js. Alleen bestanden maken als nodig. Geen Core-duplicatie.