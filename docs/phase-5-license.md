# WP5.1 – documentaire licentie- en privacytoets
Peildatum 4 december 2026. Publieke documentatie, geen API-call met credential, geen echte kijkgegevens.

## Primaire bronnen geraadpleegd
- [FAQ](https://developer.themoviedb.org/docs/faq): gratis niet-commercieel gebruik met bronvermelding; commerciële licentie apart; geen SLA. Approved logo in About/Credits, ondergeschikt aan eigen merk; vereiste prominente notice: "This product uses the TMDB API but is not endorsed or certified by TMDB." Logo niet zelf wijzigen. TMDB claimt geen eigendom van alle geleverde data/beelden; geen blanket rechtenclaim.
- [Getting started](https://developer.themoviedb.org/docs/getting-started): eigen account/API-registratie vereist aanvaarding volledige voorwaarden. [API-voorwaarden](https://www.themoviedb.org/api-terms-of-use) en [privacyverklaring](https://www.themoviedb.org/privacy-policy) rechtstreeks niet toegankelijk via webtool. Geen inhoud of actuele versie als bevestigd rapporteren.
- [Application auth](https://developer.themoviedb.org/docs/authentication-application): API Read Access Token als Authorization Bearer mogelijk, geen reden API-key als URL-parameter te gebruiken.
- [Movie watch providers](https://developer.themoviedb.org/reference/movie-watch-providers) en [TV watch providers](https://developer.themoviedb.org/reference/tv-series-watch-providers): JustWatch-data per land, bronvermelding JustWatch verplicht; TMDB-link is niet rechtstreeks afspeellink. Geen claim dat seizoen/aflevering op elke genoemde dienst te zien is.
- [Image basics](https://developer.themoviedb.org/docs/image-basics): images via configuratie en bestandspad; HTTPS CDN; alleen bekende veilige paths/sizes, geen willekeurige externe URL.
- [Rate limiting](https://developer.themoviedb.org/docs/rate-limiting): circa 40 requests/s als variabele bovengrens, 429 respecteren, geen vaste quota/SLA. [Errors](https://developer.themoviedb.org/docs/errors).
- [Languages](https://developer.themoviedb.org/docs/languages): locale en regio apart. [Finding data](https://developer.themoviedb.org/docs/finding-data): search en ID-based lookup.

## Onbevestigde onderdelen
Een [niet-officiële kopie/samenvatting](https://apis.io/api-terms/tmdb/tmdb-terms-of-service/) vermeldt een cachegrens van zes maanden. Dat is een aanwijzing, geen actuele primaire licentiecontrole. De volledige voorwaarden, eventuele uitzonderingen voor persoonsgegevens, afbeeldingen, verwijderverplichtingen, permanente externe IDs, duurzaam feitelijk runtime-/afleveringsbewijs en backup/sync/Git-historie zijn niet geverifieerd. Geen juridisch advies of claim van AVG-conformiteit.

Poort: verkrijg actuele tekst van API-voorwaarden en privacybeleid via normale toegang van opdrachtgever (geen accountcredentials delen), of bevestiging van TMDB; leg relevante versie/datum en toegestane datacategorieën vast. Gebruiker moet eigen voorwaarden zelf accepteren bij API-registratie. Geen automatische permanente kopie, ook niet via eigen titelvelden. Geen live activering op basis van FAQ alleen. Er is geen nieuw token aangemaakt/opgevraagd en geen live API-proef gedaan. Alleen synthetische tests voor ontwikkelwerk vóór poort.

## Primaire toets – 28 december 2026
De volledige teksten zijn op 28 december 2026 rechtstreeks gelezen: [API-voorwaarden](https://www.themoviedb.org/api-terms-of-use) (bijgewerkt 20 oktober 2023), [gebruiksvoorwaarden](https://www.themoviedb.org/terms-of-use) (bijgewerkt 10 mei 2024) en [privacybeleid](https://www.themoviedb.org/privacy-policy) (geldig vanaf 24 augustus 2026). Geen API-call, geen token. Dit vervangt voor deze teksten de status "onbevestigd" hierboven. Geen juridisch advies en geen claim van AVG-conformiteit.

| Onderwerp | Voorschrift | Gevolg voor de app |
|---|---|---|
| Gebruik | Alleen niet-commercieel; elke directe of indirecte inkomst uit TMDB vraagt een aparte overeenkomst (§1.C, §2) | Geen betaling, advertenties of andere inkomsten |
| Licentie | Niet overdraagbaar, geen sublicentie; identiteit van de app niet verhullen (§1.A, §1.C) | Iedere gebruiker een eigen sleutel, geen gedeelde of ingebouwde sleutel |
| Bewaren | Informatie uit TMDB niet langer dan 6 maanden cachen (§1.C) | Naar de letter ook ID's en speelduur; niet in kluis, events, SyncData, back-up of export |
| Beëindiging | Gebruik direct stoppen en alle TMDB-inhoud wissen, ook de cache (§1.D) | Wissen moet volledig kunnen |
| Bronvermelding | Logo minder prominent dan het eigen logo en een vaste tekst op een prominente plek (§3); JustWatch bij streamingaanbod | Scherm Over/Bronnen nodig vóór activering |
| Posters | Zelfde regels als andere inhoud; geen afgeleide werken, geen garantie over rechten van derden (§1.C, §6) | Niet bewerken, niet in repository of export |
| AI | Niet gebruiken in verband met een AI-toepassing of voor training (§1.C) | Testdata blijft synthetisch |
| Privacy | Onder meer IP-adres, API-gebruik en zoekgegevens; geen vaste bewaartermijn, verwerking ook buiten de EER | Vooraf melden; geen kijkhistorie, beoordelingen of notities meesturen |

De kolom "Gevolg voor de app" is uitleg, geen tekst van TMDB.

**Gekozen richting (opdrachtgever, 28 december 2026):** TMDB-gegevens alleen tijdens de ontgrendelde sessie, in het werkgeheugen. Geen cache op het apparaat en geen duurzame koppeling.

**Nog open:**
- De tekst voor de bronvermelding verschilt. §3 van de voorwaarden: "This [website, program, service, application, product] uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB." De FAQ heeft de kortere zin die hierboven staat. Voorstel: de tekst uit de voorwaarden.
- De API-voorwaarden zeggen niets over geheimhouding van de sleutel in een browserapp. De D17-eisen voor versleutelde opslag op het apparaat blijven gelden.
- De voorwaarden kunnen op elk moment wijzigen (§10.H); opnieuw controleren vlak vóór activering.
- De overige D17-poorten, zoals logo en bronvermelding in de app, CORS- en platformbewijs en eigen akkoord van de gebruiker bij TMDB. Live activering vraagt afzonderlijke toestemming.
