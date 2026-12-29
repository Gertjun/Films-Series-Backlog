# Changelog

## 0.46.0 – ontwikkelkandidaat (niet gepubliceerd)

- Terugblik begint met het jaar in één oogopslag: hoeveel uur je keek, het aantal films en afleveringen, en welk deel van de tijd werkelijk of geschat is.
- Daaronder staan de maanden, met per titel een omslag, het aantal afleveringen en de laatste kijkdag. Alleen de nieuwste maand staat open.
- Kijkmomenten zonder datum, met een dag in de toekomst of met een dag in een andere tijdzone hebben een eigen regel en tellen bij geen enkel jaar mee. Betwiste kijkmomenten zijn zichtbaar, maar tellen niet mee.
- Alle kijkmomenten en Alle cijfers staan een stap verder. Bij Alle cijfers zijn de tabellen ingeklapt; het gekozen jaar gaat mee.
- Een nieuwe of gecorrigeerde kijkdatum kan niet meer in de toekomst liggen.
- Hersteld: de melding dat een veld intussen is gewijzigd, blijft nu staan tot je opslaat.
- Geen wijziging van datamodel, Core of verbindingsregels.

## 0.45.1 – ontwikkelkandidaat (niet gepubliceerd)

- [Core v1.13.0](docs/phase-8/core-1130.md). Synchroniseren van een grote bibliotheek vraagt minder rekenwerk, omdat Core goedgekeurde gegevens niet steeds opnieuw controleert.
- Hersteld in Core: een wachtwoordwijziging tijdens of na een haperende opslag kon nieuwe gegevens met oude overschrijven.
- Geen wijziging van datamodel, kluisformaat of verbindingsregels.

## 0.45.0 – ontwikkelkandidaat (niet gepubliceerd)

- De pagina van een film of serie begint met een staande omslag, de titel en één duidelijke knop. Status, cijfer, notitie en kijkmomenten staan ingeklapt op één regel met hun huidige waarde. Prioriteit, collecties, gegevens, TMDB en verwijderen staan achter de knop met drie puntjes.
- Nieuw: Gezien op een film legt vandaag als kijkdag vast, met de bekende speelduur als schatting. Ongedaan maken herstelt kijkmoment en status samen.
- Series: de volgende aflevering staat bovenaan. Seizoenen zijn ingeklapt, met het aantal geziene afleveringen en een voortgangsring. Per aflevering afvinken kan direct; de rest van een seizoen in één keer kan ook en krijgt een onbekende kijkdatum.
- Een regel die open staat, blijft open na het opslaan. Getypte tekst in een ander formulier blijft ook staan.
- Hersteld: een vastgehouden toets vinkt geen tweede aflevering af, ook niet na lang vasthouden. Tweemaal Enter op Ongedaan maken legt niet meteen opnieuw iets vast.
- Geen wijziging van datamodel, Core of verbindingsregels.

## 0.44.0 – ontwikkelkandidaat (niet gepubliceerd)

- Nieuw: echte koppeling met TMDB, met een eigen API-leestoken. De app bewaart het token pas nadat TMDB het heeft geaccepteerd, versleuteld en alleen op dit apparaat.
- Nieuw: echte afbeeldingen bij titels die in beeld zijn. Ze blijven alleen in het werkgeheugen en verdwijnen bij een ander venster, vergrendelen en uitschakelen. Bij twijfel, zonder internet of bij een fout blijft de getekende omslag staan.
- Opzoeken bij TMDB gebruikt echte gegevens. De verzonnen gegevens zitten niet meer in de app.
- Het officiële TMDB-logo en de vaste tekst staan bij de gegevens en in Instellingen.
- De app mag verbinding maken met api.themoviedb.org en image.tmdb.org, en doet dat alleen als TMDB is ingeschakeld.
- Geen wijziging van datamodel of Core.

## 0.43.0 – ontwikkelkandidaat (niet gepubliceerd)

- Nieuw: Start, Films en Series tonen titels als omslagen in plaats van lange lijsten. De app tekent de omslag zelf uit het vaste nummer van de titel; er wordt niets opgehaald of bewaard. Dit is ook de vaste plek voor een latere echte afbeelding.
- Films en Series zijn eigen schermen, met de tabbladen Op de lijst (bij Series: Kijklijst) en Bekeken. Gestopte titels staan bij Bekeken, met het label Gestopt. Toevoegen en zoeken met filters zitten achter een knop; een zoekopdracht of filter kijkt door alle titels.
- Nieuw: de volgende aflevering is met één tik af te vinken. Dat legt vandaag als kijkdag vast, met de bekende speelduur als schatting. Ongedaan maken kan direct daarna; het kijkmoment blijft dan als ingetrokken in de geschiedenis staan. Een tweede tik binnen 0,8 seconde telt niet mee.
- Start toont Verder kijken, zoeken door films en series, de twee lijsten, zelf ingevoerde komende afleveringen en een melding bij een conflict in de geschiedenis.
- Geschiedenis en Analyse staan samen onder Terugblik, als Geschiedenis en Cijfers. Import, export en thema staan ingeklapt onder aan Start.
- Vervallen op Start: de lijsten Prioriteit in backlog en Recent toegevoegd (nu: sorteren bij Films en Series) en de kijktijd van dit jaar (nu: Terugblik, Cijfers).
- Accentkleur amber in alle thema's behalve Hoog contrast.
- Geen wijziging van datamodel, Core of verbindingsregels.

## 0.42.0 – ontwikkelkandidaat (niet gepubliceerd)

- Nieuw: Instellingen > Filmgegevens en bronnen, met uitleg over privacy, land voor streamingaanbod en de bronvermelding van TMDB en JustWatch.
- Nieuw: Opzoeken bij TMDB in het detail van een film of serie, met zoekresultaten, details, seizoenen en streamingaanbod. Dit werkt alleen met verzonnen gegevens. De app maakt geen verbinding met TMDB en het tokenveld is uitgeschakeld.
- Opgehaalde gegevens verdwijnen bij een ander venster, instellingen, navigatie, sluiten, vergrendelen en na 15 minuten; streamingaanbod na 5 minuten. Ze komen niet in de kluis.
- Vervallen: het fictieve voorbeeld op Overzicht. De verzonnen antwoorden blijven als testdata.
- Geen wijziging van datamodel, Core of verbindingsregels.

## 0.41.2 – ontwikkelkandidaat (niet gepubliceerd)

28 december 2026 · [Films 0.41.2 en Core v1.12.2](docs/phase-8/core-122.md) vervangt de eerdere kandidaat. IndexedDB behoudt geplande synchronisatie na geweigerde invoer en na een bevestigde appinstelling, zolang automatische synchronisatie aan blijft en de bestemming gelijk is. Mislukt het opslaan van een appinstelling, dan vervalt de planning. De eigen instellingenschermen van Core en opslaan tijdens vensterwissel blijven uitzonderingen. WP8.3 open, geen ingebruikname. Eerdere standen hieronder zijn historisch.

## 0.41.1 – ontwikkelkandidaat (niet gepubliceerd)

- Hersteld: een geopend JSON- of CSV-importvoorbeeld, met ingevulde kolommen, blijft staan bij een ander venster en bij een synchronisatie zonder nieuwe gegevens, en is daarna gewoon te importeren. Voorheen werd het gewist.
- Het voorbeeld verdwijnt nog steeds bij vergrendelen, pagina verlaten, een ander scherm, instellingen, na vijf minuten en als er echt nieuwe gegevens binnenkomen.

## 0.41.0 – ontwikkelkandidaat (niet gepubliceerd)

- Core v1.12.1 en de versleutelde kluis in IndexedDB. Een bestaande kluis van 0.40.0 gaat pas over na een bewuste keuze met wachtwoord. Terug naar een oudere versie kan alleen via een back-up of GitHub.
- Start- en herstelschermen staan in het midden.
- De kluis bewaart zijn lijsten voortaan in vaste volgorde (op id), dezelfde als na een synchronisatie. Voorheen kon een synchronisatie zonder nieuwe gegevens de volgorde wijzigen, waardoor Core het scherm opnieuw opbouwde en getypte tekst of een gekozen importbestand verloren ging. Een kluis met een andere volgorde wordt bij de eerste keer openen eenmalig herschreven; records wijzigen niet.
- Het open scherm en ongeslagen invoer blijven staan bij een wissel van venster of tabblad en bij een synchronisatie zonder nieuwe gegevens. Importeren via een bestandsvenster werkt.

## 0.40.0 – ontwikkelkandidaat (niet gepubliceerd)

- De historie-audit bewijst per groep een volledige lineaire ouderketen en gebruikt uitsluitend binnen die gecontroleerde keten een lokale causale index. Vertakte, omgekeerde, onvolledige of ambigue ketens behouden de bestaande DAG-route; alle structurele en inhoudelijke historiecontroles blijven verplicht. Geen Core-, schema-, provider- of benchmarkwijziging. Nieuwe gerichte regressietests; onafhankelijke exacte CI vereist.

## 0.39.0 – ontwikkelkandidaat (niet gepubliceerd)

- De structurele historiecontrole loopt door de bestaande ouderrelaties met een expliciete stapel. De controle blijft iteratief, accepteert elke geldige eventvolgorde en weigert ontbrekende ouders en cycli.

## 0.38.0 – ontwikkelkandidaat (niet gepubliceerd)

- De historie-audit voert minder graafwerk uit wanneer een kijkregistratie alleen haar oorspronkelijke event heeft of haar kijkronde alleen een start-event. De koppeling met de causale voorganger blijft verplicht.

## 0.37.0 – ontwikkelkandidaat (niet gepubliceerd)

- Minder tijdelijke allocaties bij de structurele controle van kijkregistraties en historische events. De bestaande validatie- en synchronisatiepoorten blijven gelden.

## 0.36.0 – ontwikkelkandidaat (niet gepubliceerd)
- CI #51 233/233 Node, beide Chromiumstappen, zeven validated markergevallen groen, 18/21 schaalproeven. Auditlokale index voor cyclusevents en checkpointevidence, hergebruik reeds gefilterde watchevents; alle structurele/causale regels behouden, geen cache tussen audits. Negatieve synthetische karakterisering no-validator pre-GET write en geïnjecteerde same-SHA dirty upload, geen positieve legacyacceptatie. Nieuwe CI vereist, geen Core/schema/providerwijziging.

## 0.35.0 – ontwikkelkandidaat (niet gepubliceerd)
- CI #49 functionele job 230/230 Node en beide Chromiumstappen, 18/21 schaalproeven. Bestaande persoonlijke JSON-limieten (16 MiB, 20.000 records inclusief events) blijven gelijk; getypeerde capaciteitsfouten en duidelijke Nederlandse melding, geen gedeeltelijke export, grensproef 20.000/20.001. Centrale multipart ontwerp-PR #84 geautoriseerd, geen implementatie. Geen Core-, schema-, provider- of criteriumwijziging; nieuwe CI vereist.

## 0.34.0 – ontwikkelkandidaat (niet gepubliceerd)
- CI #48 functionele job groen (227/227), drie timeouts, grote envelop gemeten 149.973.584 bytes. Vermijd dubbele keyenumeratie en datumparse met behoud strikte validatie, regressies op holes/extra keys en datumgrenzen. Meet tijd/aantal validatie-/merge-/migrate-hooks en mock GET/PUT, aparte werkelijke gepinde Contents-to-Blob regressie met synthetische >1 MiB kluis. Centraal transportvoorstel uitsluitend ontwerp, geen implementatie. Geen Core-, schema-, provider- of criteriumwijziging; nieuwe CI vereist.

## 0.33.0 – ontwikkelkandidaat (niet gepubliceerd)
- WP8.2/8.4 formeel geaccepteerd op 0.31.0. CI #47 225/225 Node, beide Chromiumstappen, grote merge nu voltooid, drie timeouts. Private synchrone merge-inputs na volledige structurele check met afzonderlijk gesorteerde arrays, behoud detached canonical resultaat en publieke migrate-clone; benchmark SHA-256 over identieke canonical bytes in chunks, gelijkwaardigheidsproeven en behoud alle samples/bewijs/deadline. Transportgrens en portabiliteit afzonderlijk gedocumenteerd. Geen Core-, schema- of providerwijziging; nieuwe CI vereist.

## 0.32.0 – ontwikkelkandidaat (niet gepubliceerd)
- CI #46 functionele regressies groen, performance vier timeouts. Positieve structurele JSON-gelijkheid zonder canonical-kopieën, met oorspronkelijke fallback; geen gewijzigde conflictregels. Benchmark vermijdt dubbele hashing van dezelfde output en vaste referentie, behoudt drie echte samples, onafhankelijke audit, uploaded-decrypt digest en 45s deadline. WP8.2/8.4 afzonderlijk ter acceptatie op 0.31.0. D33 en volledige capaciteit open; geen Core-, schema- of providerwijziging.

## 0.31.0 – ontwikkelkandidaat (niet gepubliceerd)
- CI #45: 13/13 gepaarde digests gelijk, vier alleen kandidaat voltooid, vier beide timeout; kleine mock sync +21,3%. Verwijder dubbele structurele validatie aan de app-vaultgrens (volledige audit blijft), vergelijk gevalideerde gesorteerde snapshots per record zonder twee volledige canonical JSON-strings, meetdiagnostiek bij timeouts zonder wijziging deadline, schaal of bewijs. Aangescherpte legacy quota-write/flush-karakterisatie; correcte quotadiagnose en capaciteit open tot officiële D33. Geen Core-, schema- of providerwijziging; nieuwe CI vereist.

## 0.30.0 – ontwikkelkandidaat (niet gepubliceerd)
- CI #44 performancejob rood; analyseprojectie met één volledige audit per synchrone batch, bewezen lineaire parentketen fast path met DAG-fallback, lokale tijdzonecache. Nieuwe vergelijking, browserproeven gevulde bibliotheek, systeemthema, virtuele importtimer en echte legacy-quota-karakterisering. Centrale opslagafhankelijkheid D33; geen Corewijziging of capaciteitacceptatie.

## 0.29.0 – ontwikkelkandidaat (niet gepubliceerd)
- Verse causale indexen bij samenvoeging, catalogus en duplicaatdetectie; scoped seriesprojecties, volledige facets zonder overbodige sortering, paginering 40 titels. Vergelijkende synthetische schaalproef op exacte 0.27.0 en kandidaat; aanvullende CSV/metadata-privacy- en meetpuntbrowserproef. Geen wijziging Core, schema of licentiepoort; onafhankelijke CI vereist.

## 0.28.0 – ontwikkelkandidaat (niet gepubliceerd)
- Fase 7 geaccepteerd, fase 8 parallel gestart. Responsieve appbediening, benoemde scrollregio's, focus bij titelopening en terugkeer, scrollbehoud series, toegankelijke importtabellen, previewwissen bij instellingen, duidelijke scheiding technische Core-export/persoonlijke JSON/CSV. Geen Core-, schema- of providerwijziging; onafhankelijke CI vereist.

## 0.27.0 – ontwikkelkandidaat (niet gepubliceerd)
- Beperkte CSV-uitwisseling van actieve titels met UTF-8, flexibele kolommapping, dubbele naamdetectie, expliciete preview en één Core-transactie. Importgebeurtenissen op importmoment, onbekend checkpoint en aparte bevestiging actuele stand; geen fictieve kijkhistorie. Integrale JSON/CSV/versleuteld herstelregressie. Onafhankelijke CI vereist.

## 0.26.0 – ontwikkelkandidaat (niet gepubliceerd)
- Fase 6 geaccepteerd; fase 7 parallel gestart. Persoonlijke versiegebonden leesbare JSON-export, strikte lokale bestandsvalidatie en historiebehoudend importvoorbeeld met collectieaantallen, mogelijke dubbelnamen/conflicten, sessie-/snapshotbinding en atomaire Core-update. Geen provider-, credential- of syncmetadata in export; versleutelde back-up afzonderlijk. CSV volgt. Onafhankelijke CI vereist.

## 0.25.0 – ontwikkelkandidaat (niet gepubliceerd)
- Causale bruto backlogstromen, ononderbroken backlogleeftijd, unieke kijkdagen/titels/afleveringen/rondes en weekdagen, actuele rondescores, jaarvergelijking over gelijke kalenderperiode. Actueel dashboard met prioriteiten, verder kijken en bekende komende afleveringen; read-only geschiedenis met datumprecisie, correcties/intrekking/conflict, navigatie naar bestaande details. Geen datawrites of externe provider. Onafhankelijke CI vereist.

## 0.24.0 – ontwikkelkandidaat (niet gepubliceerd)
- Fase 6 parallel geautoriseerd, fase 5 formeel open. Read-only statistische basis op gecontroleerde historische projecties, maandelijkse film-/serie-backlogstanden, geobserveerde werkelijke/geschatte kijktijd, expliciete dekking/uitsluitingen, uitsplitsingen naar diensten/genres/series/seizoenen/rondes, actuele titelratings met 0 versus onbekend. Analysejaar, lokale grafieken, toegankelijke tabellen en privacygebonden vergroting. Schema/Core/CSP onveranderd; onafhankelijke CI vereist.

## 0.23.0 – ontwikkelkandidaat (niet gepubliceerd)
- Afzonderlijk, expliciet geopend fictief metadata-voorbeeld: zoekresultaten/matchreden, film- en seriedetails, seizoenen, afleveringen, posterreferentie, regionale aanbodstatus, lege resultaten en gesimuleerde storing. Alleen lokaal transport en fictieve vaste gegevens; geen kluis-/devicewrites, externe netwerkverzoeken, beeldfetch of live activering. Sessieabort, navigatie, sluiting en verval wissen voorbeeld. Core en schema ongewijzigd; CI vereist.

## 0.22.0 – ontwikkelkandidaat (niet gepubliceerd)
- Handmatige eigen kijkdiensten met vaste UUID/naam/regio, abonnementsstatus, logisch archiveren/herstellen en causale gebeurtenissen. Film-, individuele en bulk-afleveringsregistratie met dienstkeuze; historische correctie en dienstfilter, onbekend expliciet en onderscheid tussen eigen registraties en onbekende actuele beschikbaarheid. Geen provideractivering of Core-wijziging. Onafhankelijke CI vereist.

## 0.21.0 – ontwikkelkandidaat (niet gepubliceerd)
- Officiële immutable Core 1.10.0, onafhankelijke verificatie van werkelijke ZIP, SHA-256 en 21 bestanden; drie gewijzigde Core-modules byte-identiek met tag, 18 overige Core-bestanden reeds identiek. App-eigen pin/versies/precache en synthetische D31-sessiebrug, test op echte shell-context, settings en historiegrens, annulering bij merge-herstel, oude sessie en offline heropening. Positieve upgrade van exacte 0.20.0 met behoud data, events, wrapping en apparaatinstellingen. Geen live transport, provider-UI, CSP-wijziging of permanente providerdata. Onafhankelijke integratie-CI vereist.

## 0.20.0 – ontwikkelkandidaat (niet gepubliceerd)
- D17 geaccepteerd; synthetische, niet-geactiveerde TMDB-adapter met strikt GET/Bearer-contract, normalisatie, type/ID/jaarmatching, seizoen/episode, veilige posterdescriptor, regionale JustWatch-informatie en begrensde sessiecache met quota, timeout en abort. Geen providerresponse, koppeling, token of wijziging in persoonlijke payload; geen live transport/CSP-wijziging. Core D31 afzonderlijke PR #80.

## Fase 5 – documentatie (geen runtimeversie)
- Fase 4 formeel geaccepteerd op 78c1f58562ca5de0a5bf18bdf623f1a4c2aeac62. Licentie-, privacy- en Core-interface-audit; D17 open. Geen runtime- of Core-wijzigingen, geen externe API-calls.

## 0.19.0 – ontwikkelkandidaat (niet gepubliceerd)
- D16 cataloguscorrecties en logisch archiveren/herstellen met behoud van UUID, historische bewijsgebeurtenissen en kijkduur; expliciete legacy-observatie. Seriegegevens, collecties, rondebeoordeling, filters en historische afrondingen in detail.

## 0.18.0 – ontwikkelkandidaat (niet gepubliceerd)
- D16: expliciete causale catalogusbevestiging, levenscyclus, unieke voortgang, bewust voltooien en heropenen met behoud van afsluitbewijs en bestaande UUID. Cataloguscorrecties en resterende seriedetails volgen.

## 0.17.0 – ontwikkelkandidaat (niet gepubliceerd)
- Fase 3 formeel geaccepteerd. Eerste fase-4-bundel: offline series, seizoenen, afleveringen, catalogusevents, atomair individuele/bulk-kijkmomenten, unieke voortgang op bekende verschenen afleveringen, correcties. Catalogusvolledigheid en afronding kijkrondes nog open.

## 0.16.0 – ontwikkelkandidaat (niet gepubliceerd)
- D15: zelfstandig collectieaggregate met aanmaken, hernoemen, archiveren en herstellen; causale samenvoeging, behoud van lidmaatschappen, offline beheer en upgradeproeven met echte 0.15.0.

## 0.15.0 – ontwikkelkandidaat (niet gepubliceerd)
- Gecombineerde facet-aantallen, filters op exacte beoordeling inclusief nul, veilige selectie-terugval en correctie van exacte UTC-kijktijdstippen zonder verlies van precisie.

## 0.14.0 – ontwikkelkandidaat (niet gepubliceerd)
- Optionele handmatige filmmetadata, titelvarianten, releasejaar/genre-filters en speelduursortering. Historische kijktijdschatting uit bekende runtime, niet achteraf herberekenen. Causale collectielidmaatschapmutaties zonder fysieke verwijdering; behoud filters in DOM tijdens ontgrendelde sessie. Uitgebreide compatibiliteitsproeven.

## 0.13.0 – ontwikkelkandidaat (niet gepubliceerd)
- Kijkmomentcorrectie, aparte rondebeoordelingen, expliciete dubbele-kijkmomentresolutie, collectie-aanmaak/lidmaatschap en gecombineerde filters. Upgradeproef wacht op daadwerkelijke sessievergrendeling en documentnavigatie; onafhankelijke CI vereist.

## 0.12.0 – ontwikkelkandidaat (niet gepubliceerd)
- Fase 2 en D14 formeel geaccepteerd; eerste offline filmbibliotheek met CRUD, favoriet, status, prioriteit, rating, kijkrondes, zoek/filter/sortering, logische verwijdering/herstel en causale detailwijzigingen zonder vrije tekst in events.

## 0.11.0 – ontwikkelkandidaat (niet gepubliceerd)
- Integrale upgradeproef vanaf echte v0.2.0, gesimuleerde twee-clientsynchronisatie met restore en logische verwijdering, lokale reset-isolatie en expliciet privacycontract.

## 0.10.0 – ontwikkelkandidaat (niet gepubliceerd)
- Expliciet geobserveerd nieuw historisch meetpunt met causale frontier, latere oudere events maken dekking onzeker. Dubbele kijkmomenten expliciet behouden of één behouden via compensatie; verplichte audit van resolutiebewijs.

## 0.9.0 – ontwikkelkandidaat (niet gepubliceerd)
- Officiële immutable Core 1.8.0; D12 merge-herstel geactiveerd met behoud actieve credentials; actuele herstelbediening en integrale tests. Geen fase-2-acceptatie.

## 0.8.0 – ontwikkelkandidaat (niet gepubliceerd)
- D12 geregistreerd; gecontroleerde historiebehoudende herstelberekening met behoud van identiteiten en immutable events/checkpoints, bewijs via geïsoleerde Core-kluizen en karakterisatie van credential-rollback. Live afwijkend herstel nog geblokkeerd; afzonderlijke Core-beoordeling vereist.

## 0.7.0 – ontwikkelkandidaat (niet gepubliceerd)
- Verplichte historie-audit aan de echte Core-kluisgrens, checkpointbewijs, herberekende dubbele kijkconflicten, causale rondecontrole en integrale herstel-/syncproeven. Afwijkend restore blijft geweigerd totdat herstelbetekenis expliciet is vastgesteld.

## 0.6.0 – ontwikkelkandidaat (niet gepubliceerd)
- Onafhankelijke historie-audit, expliciet leeg startcheckpoint en gatmarkering, backlogprojectie met onbekende perioden, geobserveerde kijktijd met datumprecisie, DST, correcties en uitsluiting van mogelijke duplicaten.

## 0.5.0 – ontwikkelkandidaat (niet gepubliceerd)
- Deterministische event- en recordvereniging, causale veldkeuze, expliciet statusconflict en resolutie, signalering van concurrerende mogelijk dubbele kijkregistraties. Onverenigbare data fail-closed; afwijkend restore blijft geblokkeerd.

## 0.4.0 – ontwikkelkandidaat (niet gepubliceerd)
- Gecontroleerde domeincommando's en append-only events, correctie/intrekking, onafhankelijke kijkrondes, datumprecisie, Core-contextadapter en opslagretryproeven. Reconciliatie van divergente snapshots nog geblokkeerd.

## 0.3.0 – ontwikkelkandidaat (niet gepubliceerd)
- Schema 1 domeinvorm, migratie van lege foundation, twaalf collecties, UUID-identiteit, referentiële en structurele eventvalidatie. Afwijkende domeinsnapshots en fysieke verwijderingen voorlopig fail-closed tot WP2.4–2.6.

## 0.2.0 – ontwikkelkandidaat (niet gepubliceerd)
- Officiële Core v1.7.0, opt-in foundation-reconciliatie en synthetische herstel-/sync-integratieproeven. Geen domeinfunctionaliteit.

## 0.1.0 – ontwikkelkandidaat (niet gepubliceerd)
- Fase 0 ontwerp geaccepteerd; fase 1 unieke identiteit, lege schil, strikte foundation-payload, scoped worker, app-eigen CI. Geen domeinfunctionaliteit of externe metadata.
