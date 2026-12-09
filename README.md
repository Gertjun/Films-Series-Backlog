# Films & Series Backlog
Persoonlijke versleutelde film- en seriebibliotheek. Nederlandse, frameworkloze PWA op officiële Core v1.10.0. Ontwikkelkandidaat v0.39.0 is ongepubliceerd.

v0.39.0 op `a1dbb03732c3fa1ea6bb9c73d85cf025e8c0d009`, tree `dacb43cb3bf95a2a4f0c653fe6b7bf3cbeb7b4db`: [CI #61](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/47626834815) bevestigt 239/239 Node en beide Chromium-proeven. De schaaljob is rood met 19/21 volledige scenario’s, 13 gelijke gepaarde digests en geen gepaarde regressie boven 10%. Normale mock-sync: 3/3 volledige samples, mediaan 9,85 s operatietijd. Grote unlock: 2/3 en grote mock-sync: 0/3 binnen de bestaande procesgrens van 45 s. WP8.3 blijft technisch en formeel open.

Hercontrole 9 december: [CI #62](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48273872294) op docs-head `25d42f866a1df9ba15127292a537ac49eeaa0a76` bevestigt 239/239 Node en beide Chromium-proeven; performance rood, 18/21 volledige scenario’s, 13 gelijke gepaarde digests, 5 kandidaat-only, kleine unlock +39,82% (review open), normale sync 1/3, grote unlock 1/3, grote sync 0/3 binnen 45 s. Runtime v0.39.0 ongewijzigd; geen causale regressieclaim tussen runners. Zie fase-8-dossier.

WP8.3 staat technisch en formeel open. Fase 8 staat op 75% en het programma op 37/48 werkpakketten en 78,5% gewogen, zowel technisch als formeel. Fase 5 blijft open met gesloten live providerpoort. De overige faseacceptaties staan in de roadmap. Gebruik synthetische gegevens tot releaseacceptatie.

[Ontwerp](docs/phase-0/README.md) · [Roadmap](ROADMAP.md) · [Besluiten](DECISIONS.md) · [Voortgang](docs/phase-0/PROGRESS.md) · [Fase 1](docs/phase-1.md) · [Fase 2](docs/phase-2.md) · [Fase 3](docs/phase-3.md) · [Fase 4](docs/phase-4.md) · [Fase 5](docs/phase-5.md) · [Fase 6](docs/phase-6.md) · [Fase 7](docs/phase-7.md) · [Fase 8](docs/phase-8.md) · [Privacy](docs/phase-2-privacy.md)
App-id/prefix films-series-backlog, SyncData-pad films-series-backlog/vault.json, scope relatief. Core lokaal vastgepind; geen Core-bestanden wijzigen. Zie AGENTS.md voor tests.
