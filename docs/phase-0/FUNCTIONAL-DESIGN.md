# Functioneel ontwerp
Persoonlijke mediabibliotheek, kijkplanner en analysetool. Handmatige registratie volledig offline zonder provider. Nederlandse interface; Engelse technische naamgeving.

## Schermen
- Overzicht: aantallen film/serie-backlog, bezig, kijktijd, verder kijken, recent toegevoegd, prioriteit, komende afleveringen. [Voorbeeld](visuals/dashboard.svg).
- Bibliotheek: compacte lijst en posters; zoek titel/alternatieve titel, combineer type, status, genre, dienst, releasejaar, rating, favoriet, prioriteit, beschikbaarheid; facet-aantallen, reset, sortering, behoud scroll/filter bij terugkeer. Collecties/franchises en eigen kijklijsten.
- Detail film: titel/origineel/alternatieven, release/land/taal/leeftijd, genre, beschrijving/poster/achtergrond, regisseur/cast, speelduur, status/prioriteit/favoriet/notities/rating, externe ID, beschikbaarheid en kijkhistorie.
- Detail serie: idem plus hiërarchie seizoen/aflevering, specials, individuele en gebundelde registratie, volgende aflevering, vooruitblik, correctie. [Voorbeeld](visuals/episodes.svg).
- Geschiedenis: chronologisch, datumprecisie, correcties/intrekking, meerdere kijkbeurten.
- Analyse: backlog, instroom/uitstroom, kijktijd, films/afleveringen, genres, diensten, ratings, seizoenen, series, kijkrondes, jaarvergelijking, backlogleeftijd. Zie [grafieken](visuals/analytics.svg).
- Instellingen: Core plus metadata, regio, import/export, analysevoorkeuren.

## Status en voortgang
Backlog, bezig, bekeken, gepauzeerd, gestopt. Wensenlijst als backlog/collectie. Correcties en terugzetten toegestaan. Film kan meerdere kijkbeurten hebben. Serie: unieke bekeken reguliere verschenen afleveringen per kijkronde / bekende verschenen reguliere afleveringen; onbekende of onvolledige noemer expliciet; toekomst en specials apart. Bij lopende serie onderscheid bijgewerkt en definitief voltooid. Geen dubbele voortgang bij herhaalde aflevering. Volgende aflevering eerste nog niet bekeken verschenen reguliere aflevering in gekozen volgorde. Bij cataloguswijziging historie van noemer vastleggen voor zover relevant. Bulkregistratie zonder bekende datum maakt geen fictieve kijkdatums. [Status](visuals/status.svg), [kijkrondes](visuals/rewatch.svg).

Rating 0–10 per 0,5; onbekend null; titelrating standaard, optioneel per ronde; wijzigingen historisch. Kijktijd: echte duur indien ingevoerd, anders expliciete schatting uit bekende runtime bij registratie; onbekend niet nul. Aantallen met bekende duur/datum tonen. Streamingregio NL wijzigbaar; abonnement, gratis, advertenties, huur, koop, bron/peildatum; werkelijk gebruikte dienst handmatig bij kijkmoment, nooit herberekenen op basis van actuele beschikbaarheid.

## Portabiliteit
Versiegebonden JSON volledig persoonlijk model; CSV met mapping/preview, duidelijk beperkte historie. Geen token of tijdelijke metadata in gewone exports. Versleutelde Core-back-up aparte route. Trakt-import optionele vervolgscope.