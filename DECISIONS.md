# Besluiten
Zie het gezaghebbende [fase-0-besluitenregister D01–D10](docs/phase-0/DECISIONS.md) en [fase-1-uitwerking](docs/phase-1.md). Geen dubbele besluitenlijst.

D11 (geaccepteerd): centrale opt-in historie-reconciliatie via PWA-Core D28; [uitwerking](docs/phase-2.md).
D12 (geaccepteerd door opdrachtgever): standaardherstel is historiebehoudend samenvoegen, nooit stil terugrollen. Herstel van een vroegere toestand via compensatiegebeurtenissen is een afzonderlijke toekomstige functie. Zie [herstelpoort](docs/phase-2-recovery.md) en [centrale beoordeling](docs/phase-2-core-restore-assessment.md). Geen toestemming voor generieke Core-wijzigingen zonder afzonderlijke beoordeling; geen merges/publicaties.

D13 (geaccepteerd): optionele Core merge-restore met behoud actieve credentials; centraal D29, officiële immutable v1.8.0. [PR #77](https://github.com/Gertjun/PWA-Core/pull/77). D14 geaccepteerd door opdrachtgever: historiebehoud tot bewuste verwijdering van de volledige gegevensverzameling; geen fysieke record-tombstones of per-titel permanente erasure in deze release. Zie [privacycontract](docs/phase-2-privacy.md); beperking expliciet geaccepteerd op fase-2-commit d8712db94b685fab498fdc21009831499739f0f7.
