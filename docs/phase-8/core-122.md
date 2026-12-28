# Films 0.41.2 · Integratie van Core v1.12.2

[Reservering](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-8157611780) vanaf cbd53c2ae3ea9f5b6660d50670d3a5606c9d30c6, tree 38678af363ad78c6bd2749d1d952adde132332a8. PR #2 bracht IndexedDB, #3 herstelde het importvoorbeeld. De nieuwe kandidaat behoudt beide.

Gertjun/PWA-Core v1.12.2, commit a042ccbef1d56e5b052be510b8bfed921a999d33, manifest SHA-256 d2448556ea37f7d53bb352f9fd7b4da8cd310b6821a099533e487ba9f46cfd9b. Het bronveld in het manifest verwijst naar de voorbereiding, de lock naar de tag. Alle 28 bestanden bytegelijk, 73 precache-items. Alleen indexeddb-shell-host.js verandert in de distributie. Geen wijziging aan schema, opslagkeuze of domein.

## Bewijs en grenzen

Lokale Node 24-controle 259/259. Zie de bijbehorende PR voor exacte kandidaat-CI en jobs. De nieuwe Chromium-proef in sync-order-browser.mjs koppelt een synthetische kluis, voegt een film toe, weigert een mutatie, bewaart appinstellingen en leest de automatische upload terug op een tweede apparaat. Handmatige sync blijft apart getest. De eigen Core-instellingenschermen wissen de planning nog. Opslaan tijdens een vensterwissel kan dat ook doen. Controleer in die gevallen de synchronisatiestatus en synchroniseer zo nodig handmatig. Geen lokale aanpassing van Core.

## Werkpakketten – technisch en formeel

- Afgerond volgens het [programma](../phase-0/DEVELOPMENT-PLAN.md) en eerdere acceptaties in [PROGRESS](../phase-0/PROGRESS.md): WP0.1–0.4, 1.1–1.5, 2.1–2.6, 3.1–3.5, 4.1–4.5, 6.1–6.5, 7.1–7.4 en 8.1, 8.2, 8.4.
- Fase 5 open. Behoud geaccepteerde synthetische onderdelen. Na vrijgave van licenties en privacy volgen WP5.1 tokenbeheer, 5.2 zoeken en koppelen, 5.3 verrijking en posters, 5.4 streaming per regio en 5.5 cache, quota en offlinegebruik.
- Fase 8 op 75%. WP8.3 vereist onafhankelijke controle van deze integratie, [D18](performance-policy.md) met drie samples, capaciteit, quota, posters en fysiek bewijs. Geen multipart zonder centraal akkoord.
- Fase 9 ongeopend. WP9.1 audit, 9.2 onafhankelijke CI, 9.3 praktijkacceptatie en releasevoorstel, 9.4 geautoriseerde publicatie, 9.5 afsluiting en onderhoud.

Totaal 37/48, gewogen 78,5%. Vóór ingebruikname zijn een gecontroleerde versleutelde back-up en afzonderlijk akkoord vereist. Test met verzonnen gegevens op iPhone en iPad (Safari en geïnstalleerd), Windows (Chrome en Edge), inclusief offline herstart, upgrade, focus, herstel, echte passkeys en wachtwoordterugval. Echte synchronisatie vraagt een afzonderlijk toegestane testomgeving.
