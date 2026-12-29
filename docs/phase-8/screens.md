# Schermen met omslagen (0.43.0)

Uitvoering van D23, stap 1. De beelden zijn schermafdrukken van de app op 390 × 844 met verzonnen titels.

| Start | Films | Series |
|---|---|---|
| ![Start](screens/0430-start.png) | ![Films](screens/0430-films.png) | ![Series](screens/0430-series.png) |

## Regels

- **Omslag:** `cover(id)` tekent uit het vaste nummer van de titel een vlakke illustratie (8 motieven, 6 kleurenreeksen). Elk apparaat tekent dezelfde. Niets wordt opgeslagen of opgehaald. Het element heeft `data-cover` met het nummer van de titel; een latere module mag het vervangen door een echte afbeelding.
- **Tabbladen:** wisselen wist de filters en houdt de sortering. Bekeken bevat bekeken en gestopte titels zonder open conflict. Al het andere staat op de lijst, ook titels met een conflict. Zoeken en filteren kijkt door alle titels; dan is geen tabblad actief.
- **Afvinken:** gebruikt `logEpisodes` met vandaag als dag en de bekende speelduur als schatting. De knop is een lege ring: deze aflevering is nog niet gezien. Na een tik schuift de volgende aflevering op dezelfde plek, dus elke druk binnen 0,8 seconde na de vorige telt niet mee; een herhaalde toetsaanslag telt nooit mee. De knop ontbreekt bij een conflict, zonder bekende volgende aflevering, en na een afgeronde ronde. Ongedaan maken is één actie, `undoEpisodeWatch`: het kijkmoment wordt ingetrokken en de eerdere status komt terug, samen of geen van beide. De gebeurtenissen blijven bestaan. Was het de eerste aflevering, dan blijft ook de gestarte kijkronde actief, zonder geldige kijkmomenten; de volgende tik gaat in die ronde verder.
- **Beoordeling:** onbekend blijft leeg, nul wordt als 0 getoond.
- **Breed scherm:** vanaf 1000 px staat een geopende titel naast de omslagen, op smalle schermen ervoor in de plaats.
- **Schermtoestand:** filters, tabblad en open titel staan alleen in het scherm en verdwijnen bij vergrendelen.

## De pagina van een titel (0.45.0)

| Film | Serie | Seizoen open |
|---|---|---|
| ![Film](screens/0450-film.png) | ![Serie](screens/0450-serie.png) | ![Seizoen](screens/0450-seizoen.png) |

- **Eerst zichtbaar:** omslag (2:3), titel, feiten en wat je nu kunt doen. Alle formulieren zijn dicht. Een regel toont de huidige waarde en opent op zijn plek. Open regels en getypte tekst die nog niet is opgeslagen, blijven staan als iets anders op de pagina wordt opgeslagen, alleen voor deze titel. Is hetzelfde veld intussen gewijzigd, dan staat dat erbij.
- **Meer:** zeldzame acties staan achter de knop met drie puntjes, waaronder kijken op een andere datum, afleveringen beheren en kijkrondes.
- **Film gezien:** gebruikt `logMovieWatch` met vandaag en de speelduur als schatting. Ongedaan maken is één actie, `undoMovieWatch`. De afgeronde kijkronde blijft dan bestaan met een ingetrokken kijkmoment; opnieuw afvinken begint een volgende ronde.
- **Seizoenen:** afleveringen blijven na een tik op hun plek, dus twee verschillende afleveringen snel na elkaar tellen beide; een tik tijdens het opslaan volgt daarna vanzelf. Een seizoen in één keer vraagt bevestiging, neemt alleen verschenen afleveringen en die zonder bekende verschijningsdatum, en laat de kijkdatum onbekend.
- **Conflict:** de melding staat boven de knoppen. Tot het is opgelost, is er niets af te vinken of te wijzigen.

## Terugblik (0.46.0)

| Jaar en maanden | Alle cijfers |
|---|---|
| ![Terugblik](screens/0460-terugblik.png) | ![Alle cijfers](screens/0460-cijfers.png) |

- **Jaar:** de tijd is de som van werkelijke en geschatte minuten, afgerond op hele uren; de twee delen staan er in uren en minuten bij. Kijkmomenten zonder bekende duur tellen wel als film of aflevering, niet in de tijd; hun aantal staat erbij.
- **Telling:** gelijk aan Alle cijfers. Ingetrokken kijkmomenten staan alleen bij Alle kijkmomenten. Betwiste tellen niet mee en worden zo genoemd.
- **Toekomst:** een kijkdag na vandaag (Europe/Amsterdam) telt nergens mee, net als bij Alle cijfers, en staat op een eigen regel. De datumvelden laten geen toekomstige dag toe; oudere of geïmporteerde kijkmomenten kunnen die wel hebben.
- **Maanden:** de inhoud wordt pas opgebouwd als een maand opengaat. Een titel opent zijn eigen pagina.
- **Toestand:** het gekozen jaar en de open maanden blijven staan als je een titel opent en terugkomt. Er wordt niets bewaard; na opnieuw laden begint Terugblik bij het nieuwste jaar.

## Nog open

Alle drie de stappen van het ontwerp zijn hiermee gebouwd. Bediening op een echte iPhone, iPad en Windows is niet getest.
