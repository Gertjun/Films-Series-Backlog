# Fase 1 – technisch fundament
Basis: geaccepteerde fase-0-commit 21243207fd5e705a5079ea3c48375252f1e93e67. Geen merge of publicatie. Ontwikkelversie 0.1.0, eerste release blijft 1.0.0.
| WP | Uitwerking | Bewijs vereist |
|---|---|---|
| WP1.1 | app-id, prefix, datapad, manifest, iconen | identiteit en scope |
| WP1.2 | officiële Core 1.6.0, strict empty foundation payload | pin, lokale/remote/restore afwijzing |
| WP1.3 | Overzicht, Bibliotheek, Geschiedenis, Analyse en Core-instellingen; thema's | 320px en desktop browser, lock |
| WP1.4 | relatief manifest, scope/cache, CSP zonder metadata | precache, echte offline heropening |
| WP1.5 | app-eigen node/browser CI, doc-only uitsluiting | onafhankelijke CI op exacte head |
Fase-1-payload bevat uitsluitend appId, schema:1, stage:foundation en optionele Core-metadata. Dit is een niet-gepubliceerde lege tussenstap, geen definitief domeinschema. Fase 2 definieert expliciete migratie naar schema 1 domeinvorm; oudere foundation-validator weigert de nieuwe vorm fail-closed. Geen fictieve aantallen (dashboard streepjes), geen mutatieknoppen. Thema lokaal, geen persoonlijke data. Core behoudt generieke verwijderadministratie; volledige causaliteit/herstel later. Geen externe provider, echte SyncData of native passkey-test in deze fase. Synthetische browser en vault-test zijn geen fysieke acceptatie. Performance nulmeting volgt met meetresultaten; volledige grote datasets pas na domeinmodel. CI moet eerst groen zijn.
App-iconen: eigen filmstrip/play-symbool in donkerblauw en amber, PNG 32/180/192/512 en maskable 512 plus SVG-bron. Geen externe assets. Test logt indicatieve setup/unlock-tijden van een lege kluis (inclusief bediening); geen benchmarkgarantie. Standaard SyncData-eigenaar en repo worden alleen ingevuld, geen verbinding zonder gebruiker. Fase 1 kandidaat blijft op bestaande ontwikkelbranch om extra branch te vermijden. Geërfde Core-snapshotdocs vervangen door upstream verwijzingen in fase-0-nulmeting.
