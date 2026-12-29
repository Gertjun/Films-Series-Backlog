# Ontwerp TMDB-koppeling voor filmgegevens

Ontwerp goedgekeurd door de opdrachtgever op 28 december 2026, inclusief de drie keuzes hieronder. Dit is geen akkoord voor bouw, tokeninvoer, CSP-wijziging of live gebruik. Er is geen appcode gewijzigd en geen verbinding met de TMDB-API gemaakt.

De gebruiker zoekt zelf bij één film of serie gegevens op bij TMDB. Die staan los van de eigen gegevens en verdwijnen uit de app bij wisselen van app of venster, vergrendelen of sluiten. Grondslag: [D17](../../DECISIONS.md), [fase 5](../phase-5.md) en [licentietoets](../phase-5-license.md).

## Keuzes

| Onderwerp | Keuze |
|---|---|
| Wisselen van app of venster | TMDB-gegevens wissen, met één knop om opnieuw te zoeken. Dit sluit aan op het afbreken van verzoeken door Core |
| Posters | In een tweede stap, met eigen veiligheidsproeven |
| Fictief metadata-voorbeeld op Overzicht | Weghalen zodra de nieuwe schermen er zijn. De voorbeeldgegevens blijven als testdata |

## Schermen

De beelden zijn schermontwerpen, geen schermafdrukken van een werkende functie. Alle titels, namen en diensten zijn verzonnen. Het kader "Officieel TMDB-logo" is een plaatshouder.

### Instellingen: Filmgegevens en bronnen

Een nieuwe app-eigen pagina onder Instellingen, via `renderSettings`. De pagina "Over deze app" is van Core en laat geen eigen inhoud toe. Er is geen Core-wijziging nodig.

- Standaard uit, per apparaat in te schakelen.
- Het token staat versleuteld in de apparaatinstellingen (D31) en is na opslaan niet meer zichtbaar.
- "Posters laden" verschijnt pas in de tweede stap.

![Instellingen, uitgeschakeld en ingeschakeld](tmdb-design-1-instellingen.png)

### Zoeken vanuit een film of serie

Het blok staat in het detailscherm, onder de eigen gegevens. Geen achtergrondscan: elk verzoek begint met een handeling van de gebruiker, die de titel vooraf kan aanpassen.

![Zoeken en kandidaten kiezen](tmdb-design-2-zoeken.png)

### Details, aanbod en meldingen

- Bewust geen knop "Overnemen". D17 verbiedt kopiëren naar de kluis, ook na een bevestiging.
- De eigen speelduur en die van TMDB mogen verschillen. De app wijzigt niets en telt TMDB niet mee in Analyse.
- Seizoenen en afleveringen worden apart geopend. Een seizoen heet nooit "volledig" op basis van TMDB.
- Streamingaanbod wordt apart opgehaald, per land. "Onbekend" en "geen vermeldingen" blijven verschillende meldingen.

![Details, aanbod en meldingen](tmdb-design-3-details-meldingen.png)

## Bronvermelding

De volledige vermelding staat altijd op de instellingenpagina, ook als de functie uit staat. Een korte versie staat onder elk TMDB-blok.

| Onderdeel | In de app | Bron |
|---|---|---|
| Vaste tekst | "This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB." Letterlijk, in het Engels | [API-voorwaarden §3](https://www.themoviedb.org/api-terms-of-use) |
| Logo | Officieel en ongewijzigd, kleiner dan het eigen appicoon, met de app meegeleverd | [Logo's](https://www.themoviedb.org/about/logos-attribution), [FAQ](https://developer.themoviedb.org/docs/faq) |
| Plaats | Een onderdeel voor bronnen, zoals de FAQ vraagt, en bij de gegevens zelf | [FAQ](https://developer.themoviedb.org/docs/faq) |
| Streamingaanbod | "Bron: JustWatch, via TMDB" bij elk aanbod | [Watch providers](https://developer.themoviedb.org/reference/movie-watch-providers) |
| Herkomst | Bron, ophaaltijd en taal; bij aanbod ook het land | D17 |

`TMDB_NOTICE` bevat nu nog de kortere tekst uit de FAQ en wordt bij de bouw vervangen.

## Gegevensstroom

```mermaid
flowchart LR
  K[Eigen kluis] -->|titel, jaar| G[Werkgeheugen]
  T[Token, versleuteld op dit apparaat] --> G
  G -->|zoekvraag| P[TMDB]
  P -->|resultaten| G
```

Er loopt geen pijl terug naar de kluis.

- **Naar TMDB:** titel, jaar, taal, land, het TMDB-nummer van een gekozen resultaat en het token. Het IP-adres is altijd zichtbaar.
- **Nooit naar TMDB:** kijkmomenten, beoordelingen, notities, status en collecties.
- **In het geheugen:** hoogstens 32 resultaten en 512 KiB; gegevens vervallen na 15 minuten, aanbod na 5 minuten.
- **Tempo:** hoogstens 2 verzoeken per seconde, zonder automatische herhaling.
- **CSP:** pas bij live activering `api.themoviedb.org`; `image.tmdb.org` pas bij posters.

Wissen betekent uit beeld en uit de cache van de app. Dit bewijst niet dat geheugen fysiek is overschreven.

## Proefplan met synthetische data

Alle proeven gebruiken verzonnen gegevens en een nep-token. De testbrowser onderschept verzoeken aan TMDB; een verzoek dat toch naar buiten wil, laat de proef mislukken. Geen van de nieuwe proeven is uitgevoerd (NOT RUN).

| Proef | Geslaagd als | Stand |
|---|---|---|
| P1. Verzoeken | Alleen GET naar het vaste adres; token alleen in de header; alleen toegestane velden gaan mee | Adapter getest; via de schermen nieuw |
| P2. Token en instellingen | Token niet in kluis, synchronisatie, export, koppelcode, adresbalk of foutmelding; andere instellingen gelijk, ook bij gelijktijdig opslaan | Deels getest; schermen nieuw |
| P3. Herstelbestand | Vastgesteld of een herstelbestand het token kan bevatten. Zo ja: eerst een besluit | Nieuw |
| P4. Wissen | Na app-wissel, vergrendelen, navigatie, uitschakelen en verlopen staat niets van TMDB meer in beeld; een laat antwoord verschijnt niet | Voorbeeldscherm getest; app-wissel en uitschakelen nieuw |
| P5. Scheiding | Kluis na zoeken en bekijken byte-identiek; geen nieuwe events of extra browsercache | Voorbeeldscherm getest; detailscherm nieuw |
| P6. Fouten | Offline, 401, 403, 404, 429, 5xx, time-out en kapotte antwoorden geven een veilige melding; de bibliotheek blijft werken | Adapter getest; meldingen nieuw |
| P7. Bronvermelding | Tekst letterlijk gelijk; logo ongewijzigd; JustWatch bij elk aanbod | Nieuw |
| P8. Bediening | Bruikbaar vanaf 320 px, met toetsenbord en schermlezer, in alle thema's | Deels getest; nieuwe schermen open |
| P9. CSP | Met het kandidaatbeleid lukt alleen het TMDB-adres; elk ander nieuw adres wordt geblokkeerd | Nieuw |
| P10. Posters (stap 2) | Alleen JPEG, PNG of WebP binnen een vaste maximumgrootte; geen SVG; afbeelding weg na sluiten | Nieuw |
| P11. Upgrade | Bestaande kluis en instellingen gelijk bij de update vanaf 0.41.2 | Bestaande proef uitbreiden |

Deze proeven bewijzen niet dat TMDB browserverzoeken toestaat (CORS) of dat een echt token werkt. Dat vraagt een live proef. Fysieke bediening op iPhone, iPad en Windows wordt apart getest, eerst met verzonnen gegevens.

## Volgorde en poorten

1. Ontwerp goedgekeurd en vastgelegd.
2. Bouw met verzonnen gegevens na afzonderlijk akkoord; `LIVE_PROVIDER_ENABLED` blijft `false`.
3. P1 tot en met P9 en P11 geslaagd in de CI op de exacte kandidaat.
4. Fysieke bedieningstest door de opdrachtgever.
5. Voorwaarden van TMDB opnieuw lezen vlak vóór live gebruik.
6. Live proef door de opdrachtgever met een eigen token, buiten chat en CI, na afzonderlijke toestemming.
7. Posters als eigen stap, met P10.

Geen wijziging van het datamodel en geen migratie.

Bronnen van TMDB gelezen op 28 december 2026. Codebasis van het ontwerp: `b997ccb5ee0e6d337fa02fa6d2910a4006015cee`.
