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
