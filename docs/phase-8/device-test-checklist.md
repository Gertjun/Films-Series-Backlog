# Testlijst Films & Series Backlog op iPhone, iPad en Windows

28 december 2026 · akkoord van de opdrachtgever zonder uitgevoerde stappen

Concept voor kandidaat 0.41.2. De testversies staan op https://gertjun.github.io/Films-Series-Backlog-Test/. Ze staan daar sinds 28 december 2026 online. Deel 6 vraagt daarnaast een aparte, door jou goedgekeurde synchronisatieomgeving.

## Akkoord van de opdrachtgever

Geert gaf op 28 december 2026 akkoord zonder deze lijst uit te voeren: "We hebben veel van deze functies al getest en goed bevonden in een andere app. Voor mij is dit nu akkoord."

- Alle 61 stappen staan op NIET GEDAAN. Er zijn voor Films & Series Backlog geen uitslagen op echte apparaten gemeld.
- De uitslagen uit de andere app zijn hier niet vastgelegd of gecontroleerd.
- Dit is geen akkoord op samenvoegen, publiceren of in gebruik nemen.

## Voorbereiding

> ⚠️ De app vult bij synchronisatie zelf Gertjun, SyncData en films-series-backlog/vault.json in. Dat is je echte datarepository. Pas eigenaar, repository en pad altijd eerst aan voordat je een token invult.

- [ ] Het testadres opent. Gebruik de map kandidaat voor alle delen behalve deel 4.
- [ ] Voor deel 4 de map update gebruikt. Die begint met 0.40.0 en wordt tijdens de test vervangen.
- [ ] Eén map tegelijk gebruikt. Beide mappen delen hun opslag en passkeys. Wis de testkluis via Dit apparaat wissen voordat je wisselt. Wis nooit de websitegegevens van gertjun.github.io, want daar staan ook je andere apps.
- [ ] Bij passkeys alleen "Films & Series Backlog – ontgrendelen" gekozen. De passkeys van je andere apps kunnen in dezelfde lijst staan.
- [ ] In de map kandidaat toont de app v0.41.2.
- [ ] Nieuw testwachtwoord van minimaal 12 tekens bedacht dat je nergens anders gebruikt.
- [ ] Alleen verzonnen titels gebruikt: Testfilm Noord, Testfilm Zuid, Testserie Oost.

Vul bij Uitslag in: OK, FOUT of NIET GEDAAN. Niet gedaan telt niet als geslaagd. S = Safari, A = app op het beginscherm, C = Chrome, E = Edge.

| Apparaat | Model | Systeemversie | Browserversie | Datum |
| --- | --- | --- | --- | --- |
| iPhone |  |  | Safari: |  |
| iPad |  |  | Safari: |  |
| Windows-pc |  |  | Chrome: · Edge: |  |

## Deel 1. Installatie en eerste start

| Nr | Handeling | Verwacht resultaat | iPhone | iPad | Windows |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Open het testadres in de browser. | Je ziet “Er is nog geen kluis op dit apparaat” en een formulier om een kluis te maken. | S: | S: | C: · E: |
| 1.2 | Vul twee keer het wachtwoord “kort” in en kies Kluis aanmaken. | De app weigert en vraagt minimaal 12 tekens. Er is geen kluis gemaakt. | S: | S: | C: · E: |
| 1.3 | Maak een kluis met je testwachtwoord en ontgrendel hem. | Het Overzicht opent met versie 0.41.2 en alle aantallen op 0. | S: | S: | C: · E: |
| 1.4 | Voeg in Bibliotheek Testfilm Noord toe. | De film staat in de lijst met status Backlog. | S: | S: | C: · E: |
| 1.5 | iPhone en iPad: Deel, Zet op beginscherm. Windows: kies Installeren in de adresbalk. | Er komt een pictogram met de naam Films & Series. De app opent zonder adresbalk. | A: | A: | C: · E: |
| 1.6 | Open de geïnstalleerde app. | iPhone en iPad: de app begint leeg en vraagt om een eigen kluis (aanname 1). Windows: Testfilm Noord staat er al. | A: | A: | C: · E: |
| 1.7 | iPhone en iPad: herhaal 1.3 en 1.4 in de app. | Zelfde resultaat als in Safari. | A: | A: | n.v.t. |
| 1.8 | Sluit de app helemaal af en open hem opnieuw. | De app vraagt om ontgrendelen. Daarna staat Testfilm Noord er nog. | S: · A: | S: · A: | C: · E: |

## Deel 2. Offline gebruik en behoud van invoer

| Nr | Handeling | Verwacht resultaat | iPhone | iPad | Windows |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Sluit de app af, zet vliegtuigstand aan en wifi uit, en open de app. | De app start en laat zich met je wachtwoord ontgrendelen. | S: · A: | S: · A: | C: · E: |
| 2.2 | Voeg offline Testfilm Zuid toe. Open de film en registreer hem als bekeken. | De melding Opgeslagen verschijnt en het kijkmoment staat bij de film. | S: · A: | S: · A: | C: · E: |
| 2.3 | Voeg offline Testserie Oost toe met één seizoen en één aflevering. | De serie, het seizoen en de aflevering staan in Bibliotheek. | S: · A: | S: · A: | C: · E: |
| 2.4 | Start het apparaat offline opnieuw op en open de app. | Alles uit 2.2 en 2.3 staat er nog. | S: · A: | S: · A: | C: · E: |
| 2.5 | Kies offline Instellingen, Over deze app, Zoek naar updates. | De melding “Offline; updatecontrole niet uitgevoerd.” verschijnt. | S: · A: | S: · A: | C: · E: |
| 2.6 | Typ een halve titel bij Filmtitel. Ga kort naar een andere app of een ander venster en kom terug. | Je scherm en de halve titel staan er nog. | S: · A: | S: · A: | C: · E: |
| 2.7 | Bekijk de app in het overzicht van open apps. | Je titels zijn daar niet leesbaar. | S: · A: | S: · A: | n.v.t. |
| 2.8 | Zet het netwerk weer aan. | De app werkt gewoon door en je gegevens zijn gelijk. | S: · A: | S: · A: | C: · E: |

## Deel 3. Passkeys, vergrendelen en wachtwoordterugval

Na vergrendelen toont de app “Kluis vergrendeld.” met de knop Status controleren. Die knop brengt je terug naar het ontgrendelscherm.

| Nr | Handeling | Verwacht resultaat | iPhone | iPad | Windows |
| --- | --- | --- | --- | --- | --- |
| 3.1 | Vergrendel met het slotje. Kies Status controleren en vul een fout wachtwoord in. | De melding “Het wachtwoord is onjuist.” verschijnt. De kluis blijft dicht. | S: · A: | S: · A: | C: · E: |
| 3.2 | Kies Status controleren en ontgrendel met het juiste wachtwoord. | De kluis opent met al je testgegevens. | S: · A: | S: · A: | C: · E: |
| 3.3 | Kies bij “Sneller ontgrendelen?” Nieuwe passkey en bevestig met gezicht, vinger of pincode. | De melding “Passkey ingesteld op dit apparaat” verschijnt en de kluis vergrendelt. | S: · A: | S: · A: | C: · E: |
| 3.4 | Sluit de app af en open hem opnieuw. | De passkeyvraag start vanzelf, of je ziet Ontgrendel met passkey. Na bevestigen opent de kluis. | S: · A: | S: · A: | C: · E: |
| 3.5 | Vergrendel zelf met het slotje en wacht vijf seconden. | De passkeyvraag start niet vanzelf. | S: · A: | S: · A: | C: · E: |
| 3.6 | Start de passkeyvraag en annuleer hem. Ontgrendel daarna met je wachtwoord. | De app meldt dat de passkey niet is bevestigd. Het wachtwoord werkt gewoon. | S: · A: | S: · A: | C: · E: |
| 3.7 | Zet het apparaat offline en ontgrendel met de passkey. | De kluis opent (aanname 2). | S: · A: | S: · A: | C: · E: |
| 3.8 | Kies Instellingen, Beveiliging, Passkey uitschakelen. Ontgrendel daarna opnieuw. | Alleen het wachtwoord wordt nog gevraagd. De passkey staat nog wel in je wachtwoordbeheer. | S: · A: | S: · A: | C: · E: |
| 3.9 | Kies Beveiliging, Bestaande passkey koppelen en kies de passkey uit 3.3. | De passkey werkt weer en er komt geen tweede bij. | S: · A: | S: · A: | C: · E: |
| 3.10 | Zet bij Apparaatinstellingen automatisch vergrendelen op 1 minuut. Laat de app twee minuten op de achtergrond. | De kluis is vergrendeld als je terugkomt. Er flitst geen inhoud voorbij. | S: · A: | S: · A: | C: · E: |
| 3.11 | Laat de app na ontgrendelen twee minuten open zonder iets aan te raken. | De kluis vergrendelt vanzelf. | S: · A: | S: · A: | C: · E: |

Lukt 3.3 niet omdat het apparaat geen geschikte passkey levert, noteer dan de melding. De stap is dan FOUT voor de passkey. Test daarna met 3.2 of het wachtwoord blijft werken.

## Deel 4. Updates en overzetten

Gebruik hiervoor de map update, nadat je de testkluis uit de map kandidaat hebt gewist. Stap 4.1 tot en met 4.5 beginnen met 0.40.0, die de kluis nog in de oude opslag bewaart. Stap 4.6 en 4.7 beginnen met 0.41.1 en een lege kluis.

| Nr | Handeling | Verwacht resultaat | iPhone | iPad | Windows |
| --- | --- | --- | --- | --- | --- |
| 4.1 | Maak in 0.40.0 een kluis met twee testfilms en één kijkmoment. Bewaar via Instellingen, Back-up een versleutelde back-up. | De gegevens staan in de app en het back-upbestand is bewaard. | S: · A: | S: · A: | C: · E: |
| 4.2 | Laat 0.41.2 op het adres zetten. Kies Instellingen, Over deze app, Zoek naar updates. | De balk “Er is een nieuwe versie beschikbaar” verschijnt. Er verandert nog niets. | S: · A: | S: · A: | C: · E: |
| 4.3 | Kies Bijwerken. | De app herlaadt en vraagt je bewust de kluis te migreren. | S: · A: | S: · A: | C: · E: |
| 4.4 | Vul eerst een fout wachtwoord in en daarna het juiste. | Het foute wachtwoord wijzigt niets. Met het juiste wordt de kluis overgezet. | S: · A: | S: · A: | C: · E: |
| 4.5 | Ontgrendel, vergelijk je gegevens en herhaal dit offline na afsluiten. | Films, kijkmoment en vergrendeltijd zijn gelijk aan 4.1. De app toont v0.41.2. | S: · A: | S: · A: | C: · E: |
| 4.6 | Maak in 0.41.1 een kluis met één testfilm. Laat 0.41.2 klaarzetten en open de app in twee vensters. | Beide vensters blijven op 0.41.1 tot je Bijwerken kiest. | n.v.t. | S: | C: · E: |
| 4.7 | Kies in één venster Bijwerken en open daarna het andere venster. | De app toont v0.41.2 met je testfilm. Het oude venster schrijft niet verder met de oude versie. | n.v.t. | S: | C: · E: |

## Deel 5. Back-up en herstel

| Nr | Handeling | Verwacht resultaat | iPhone | iPad | Windows |
| --- | --- | --- | --- | --- | --- |
| 5.1 | Kies Instellingen, Back-up, Versleutelde back-up bewaren. | Er komt een bestand in Bestanden of Downloads. Je titels zijn er niet in te lezen. | S: · A: | S: · A: | C: · E: |
| 5.2 | Voeg Testfilm Na Back-up toe. Kies Back-up samenvoegen, het bestand en je wachtwoord. | De melding “Back-up lokaal samengevoegd” verschijnt. Ook Testfilm Na Back-up staat er nog. | S: · A: | S: · A: | C: · E: |
| 5.3 | Exporteer in Overzicht de persoonlijke JSON en kies dat bestand bij importeren. | Het importvoorbeeld meldt dat er geen wijzigingen nodig zijn. | S: · A: | S: · A: | C: · E: |
| 5.4 | Controleer eerst of het bestand uit 5.1 er echt staat. Kies dan Dit apparaat wissen, vink aan, typ WISSEN en bevestig. | De kluis is van dit apparaat gewist. De app biedt een nieuwe start aan. | S: · A: | S: · A: | C: · E: |
| 5.5 | Open “Kluis terugzetten uit een back-up” en gebruik het bestand uit 5.1. | De melding “Je kluis is teruggezet” verschijnt. Alles van vóór 5.1 is terug. | S: · A: | S: · A: | C: · E: |

## Deel 6. QR-koppeling en synchronisatie

> ⚠️ Start dit deel pas na apart akkoord op een testomgeving: een lege private testrepository en een token dat alleen daar bij kan. Zonder synchronisatie kan de app geen koppelcode maken.

De koppelcode geeft volledige toegang tot de testkluis en het testtoken. Maak er geen schermafbeelding van en verstuur hem niet via mail of chat.

| Nr | Handeling | Verwacht resultaat | Uitslag |
| --- | --- | --- | --- |
| 6.1 | Windows: Instellingen, Synchronisatie, Verbinding instellen. Vervang eigenaar, repository en pad door de testwaarden en vul het testtoken in. | De melding “Verbinding opgeslagen” verschijnt. Er is nog niets verstuurd. |  |
| 6.2 | Windows: Nu synchroniseren. | De melding “Synchronisatie bevestigd” verschijnt. Het bestand in de testrepository bevat geen leesbare titels. |  |
| 6.3 | Windows: Ander apparaat koppelen, vink aan, Koppelcode maken. Scan de QR-code met de iPhone-camera. | Safari opent de app met de code al ingevuld. De code staat niet meer in de adresbalk. |  |
| 6.4 | iPhone, lege kluis in Safari: Koppelen, daarna ontgrendelen met het wachtwoord van de Windows-kluis. | De iPhone toont dezelfde titels als Windows. |  |
| 6.5 | iPad in Safari: herhaal 6.3 en 6.4 met een nieuwe code. | De iPad toont dezelfde titels. |  |
| 6.6 | iPhone-app op het beginscherm: maak op de iPad een code, kopieer hem en plak hem in de lege app. | De app koppelt en toont dezelfde titels (aanname 3). |  |
| 6.7 | Maak een code, wacht vier minuten en probeer hem op een leeg apparaat. | De app weigert de verlopen code. Er verandert niets. |  |
| 6.8 | Open een koppellink op een apparaat dat al een kluis heeft. | De melding “Een koppellink kan de bestaande kluis niet vervangen.” verschijnt. |  |
| 6.9 | iPhone: zet bij Apparaatinstellingen automatisch synchroniseren aan. Voeg een film toe en wacht een minuut zonder te typen. | De film is verstuurd. Na Nu synchroniseren staat hij ook op Windows. |  |
| 6.10 | Zet iPhone en Windows offline. Voeg op elk een andere film toe. Ga online en synchroniseer allebei twee keer. | Beide films staan op beide apparaten. |  |
| 6.11 | Zet beide offline. Geef dezelfde film op de iPhone status Bezig en op Windows Gestopt. Ga online en synchroniseer. | De app toont een conflict en laat jou kiezen. Er wordt niets stil overschreven. |  |
| 6.12 | Voeg een film toe en open direct Beveiliging. Ga na een minuut terug en bekijk de synchronisatiestatus. | Bekende beperking: de geplande synchronisatie kan vervallen. De status toont dan wachtende wijzigingen en Nu synchroniseren verstuurt ze. |  |
| 6.13 | Windows: Gekoppelde apparaten, meld de iPad af en synchroniseer beide. | De iPad kan niet meer synchroniseren. |  |
| 6.14 | Ruim op: trek het testtoken in en wis de testkluis op elk apparaat. | Geen apparaat kan nog bij de testrepository. |  |

## Deel 7. Toegankelijkheid

| Nr | Handeling | Verwacht resultaat | iPhone | iPad | Windows |
| --- | --- | --- | --- | --- | --- |
| 7.1 | Loop alle vijf schermen langs, staand en liggend. | Niets valt buiten beeld. Alleen tabellen schuiven opzij. | S: · A: | S: · A: | n.v.t. |
| 7.2 | Zet de zoom op 200%. | Alle tekst en knoppen blijven bereikbaar zonder de pagina opzij te schuiven. | S: | S: | C: · E: |
| 7.3 | Bedien alle hoofdknoppen met je duim. | Je raakt steeds de knop die je bedoelt. | S: · A: | S: · A: | n.v.t. |
| 7.4 | Gebruik alleen het toetsenbord. Open een film met Enter en kies Detail sluiten. | Je ziet steeds waar de focus staat. Die gaat naar het detail en daarna terug naar de film. | n.v.t. | Met toetsenbord: | C: · E: |
| 7.5 | Voeg alleen met het toetsenbord een film toe, wijzig de status en registreer een kijkmoment. | Alles lukt zonder muis. | n.v.t. | Met toetsenbord: | C: · E: |
| 7.6 | Zet VoiceOver aan, of Verteller op Windows. Ontgrendel en voeg een film toe. | Velden, knoppen en meldingen worden begrijpelijk voorgelezen. | S: · A: | S: · A: | C: · E: |
| 7.7 | Loop bij Weergave alle thema’s langs. | Tekst en knoppen zijn in elk thema goed leesbaar. | A: | A: | C: |
| 7.8 | Zet het thema op Systeem en wissel het apparaat tussen licht en donker. | De app wisselt mee. | S: · A: | S: · A: | C: · E: |

## Bevindingen

| Stap | Apparaat en browser | Wat gebeurde er | Exacte melding |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |

## Aannames

1. Safari en de app op het beginscherm delen hun opslag niet op iPhone en iPad. Je hebt daar dus twee losse kluizen ([bron](https://openpwa.net/reference/storage/home-screen-storage-isolation/)).
2. Passkeys werken alleen als het apparaat de sleutelfunctie PRF ondersteunt. Volgens [dit overzicht](https://github.com/kummahiih/private-circle/blob/main/docs/WEBAUTHN_PRF_SUPPORT.md) kan dat vanaf iOS en iPadOS 18, en met Windows Hello op een bijgewerkt Windows 11 met Chrome of Edge 147 of nieuwer. Offline ontgrendelen met een passkey is niet eerder getest.
3. Een gescande QR-code opent Safari en niet de app op het beginscherm. Daarom koppelt stap 6.6 met een geplakte code. Kopiëren van iPad naar iPhone vraagt dezelfde Apple Account op beide.
4. Starten, vergrendelen, een passkey instellen, koppelen en synchroniseren zijn nagelopen in Chromium met een nagebootste passkey en een nagebootst GitHub. De overige verwachte resultaten, waaronder 2.5, 6.7 en 6.11 tot en met 6.13, komen uit de code en de documenten.

## Wat deze lijst niet bewijst

- De opslaggrens en grote bibliotheken. De documenten vragen die proef wel, maar de grote testset past niet in de persoonlijke import. Daar is een aparte aanpak voor nodig.
- De tijdslimieten uit besluit D18. Die gelden voor de geautomatiseerde meting, niet voor deze handmatige test.
- Externe filmgegevens. Die staan uit tot de licentie rond is.
- Akkoord om te publiceren of in gebruik te nemen. Dat geef je apart.

## Bronnen

Deze lijst hoort bij kandidaat 0.41.2, commit 9fbf89e60edd06fa6453f8d251ae1c0036f043f4, met Core v1.12.2.

- [Integratie van Core v1.12.2](https://github.com/Gertjun/Films-Series-Backlog/blob/9fbf89e60edd06fa6453f8d251ae1c0036f043f4/docs/phase-8/core-122.md): apparaten, browsers en verplichte onderdelen
- [Teststrategie](https://github.com/Gertjun/Films-Series-Backlog/blob/9fbf89e60edd06fa6453f8d251ae1c0036f043f4/docs/phase-0/VALIDATION.md): fysieke proeven en toegankelijkheid
- [D33-integratie, poort 5](https://github.com/Gertjun/Films-Series-Backlog/blob/9fbf89e60edd06fa6453f8d251ae1c0036f043f4/docs/phase-8/d33-integration.md): offline start, overzetten, vergrendelen, update en herstel
- [Fase 8](https://github.com/Gertjun/Films-Series-Backlog/blob/9fbf89e60edd06fa6453f8d251ae1c0036f043f4/docs/phase-8.md): open punten voor schermlezer, zoom en aanraking
