# Films & Series Backlog
Persoonlijke versleutelde film- en seriebibliotheek. Nederlandse, frameworkloze PWA op officiële Core v1.10.0. Ontwikkelkandidaat v0.38.0 is ongepubliceerd.

De runtimebasis blijft v0.38.0 op `299177c9368d46a50fc2227d41e7ac635bda5ad9`. De nieuwste diagnose draait op testcommit `f992e4e6a7cd1eea0d0fac4af32e33c9b7633edf` (tree `9098f171ea6bc2884db8c89ea9612de065c4952e`). [CI #58](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47519219469) bevestigt 238/238 Node en beide Chromium-proeven. De performancejob bleef rood met 18/21 scenario’s en 13 gelijke gepaarde digests. Normale mock-sync kwam op 2/3 complete samples, grote unlock op 1/3 en grote mock-sync op 0/3 binnen 45 s per proces. De [auditdiagnose](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47519219478) bevestigt gelijke digests voor de gecontroleerde geldige en negatieve gevallen.

WP8.3 staat technisch en formeel open. Fase 8 staat op 75% en het programma op 37/48 werkpakketten en 78,5% gewogen, zowel technisch als formeel. Fase 5 blijft open met gesloten live providerpoort. De overige faseacceptaties staan in de roadmap. Gebruik synthetische gegevens tot releaseacceptatie.

[Ontwerp](docs/phase-0/README.md) · [Roadmap](ROADMAP.md) · [Besluiten](DECISIONS.md) · [Voortgang](docs/phase-0/PROGRESS.md) · [Fase 1](docs/phase-1.md) · [Fase 2](docs/phase-2.md) · [Fase 3](docs/phase-3.md) · [Fase 4](docs/phase-4.md) · [Fase 5](docs/phase-5.md) · [Fase 6](docs/phase-6.md) · [Fase 7](docs/phase-7.md) · [Fase 8](docs/phase-8.md) · [Privacy](docs/phase-2-privacy.md)
App-id/prefix films-series-backlog, SyncData-pad films-series-backlog/vault.json, scope relatief. Core lokaal vastgepind; geen Core-bestanden wijzigen. Zie AGENTS.md voor tests.
