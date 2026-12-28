# Schermen met omslagen (0.43.0)

Uitvoering van D23, stap 1. De beelden zijn schermafdrukken van de app op 390 × 844 met verzonnen titels.

| Start | Films | Series |
|---|---|---|
| ![Start](screens/0430-start.png) | ![Films](screens/0430-films.png) | ![Series](screens/0430-series.png) |

## Regels

- **Omslag:** `cover(id)` tekent uit het vaste nummer van de titel een vlakke illustratie (8 motieven, 6 kleurenreeksen). Elk apparaat tekent dezelfde. Niets wordt opgeslagen of opgehaald. Het element heeft `data-cover` met het nummer van de titel; een latere module mag het vervangen door een echte afbeelding.
- **Tabbladen:** wisselen wist de filters en houdt de sortering. Bekeken bevat bekeken en gestopte titels zonder open conflict. Al het andere staat op de lijst, ook titels met een conflict. Zoeken en filteren kijkt door alle titels; dan is geen tabblad actief.
- **Afvinken:** gebruikt `logEpisodes` met vandaag als dag en de bekende speelduur als schatting. De knop is een lege ring: deze aflevering is nog niet gezien. Na een tik schuift de volgende aflevering op dezelfde plek, dus elke druk binnen 0,8 seconde na de vorige telt niet mee; zo legt dubbel tikken of een vastgehouden toets niets extra vast. De knop ontbreekt bij een conflict, zonder bekende volgende aflevering, en na een afgeronde ronde. Ongedaan maken is één actie, `undoEpisodeWatch`: het kijkmoment wordt ingetrokken en de eerdere status komt terug, samen of geen van beide. De gebeurtenissen blijven bestaan. Was het de eerste aflevering, dan blijft ook de gestarte kijkronde actief, zonder geldige kijkmomenten; de volgende tik gaat in die ronde verder.
- **Beoordeling:** onbekend blijft leeg, nul wordt als 0 getoond.
- **Breed scherm:** vanaf 1000 px staat een geopende titel naast de omslagen, op smalle schermen ervoor in de plaats.
- **Schermtoestand:** filters, tabblad en open titel staan alleen in het scherm en verdwijnen bij vergrendelen.

## Nog niet in deze stap

Het detail van een film of serie, de seizoenen en Terugblik hebben nog de oude indeling. Die volgen als eigen stappen. Bediening op een echte iPhone, iPad en Windows is niet getest.
