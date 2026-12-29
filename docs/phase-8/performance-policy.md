# D18 — Prestatie-, meet- en capaciteitsgrenzen

**Geaccepteerd ontwerpbesluit — 9 december 2026.** [Voorstel en exacte criteria](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7557073207); [opdrachtgeverakkoord en scope](https://github.com/Gertjun/Films-Series-Backlog/pull/1#issuecomment-7557430265). D18 is lokaal; geen centrale Core-besluitnummering. Dit dossier operationaliseert het akkoord, geen WP8.3- of releaseacceptatie.

## Ongewijzigde referentie en datasets

| Schaal | Titels | Afleveringen | Events |
|---|---:|---:|---:|
| Klein | 100 | 500 | 2.000 |
| Normaal | 1.000 | 10.000 | 30.000 |
| Groot | 5.000 | 50.000 | 150.000 |

Exacte baseline v0.27.0: 68fb2d9e5a5a83b1d5f4ab8625cd129caf0ab429. Drie volledige samples per worker, 3 schalen × 7 operaties × 2 zijden = 42 subprocessen. Afwisselende volgorde per scenario, Node 22 dezelfde GitHub-runner, --expose-gc, 3072 MiB heap, SIGKILL-watchdog en 1 MiB logbuffer. Fixture, echte bestaande Core-crypto/KDF, create/flush, mock GET/PUT, audit, lokale en ontsleutelde upload-digests blijven ongewijzigd. Geen echte data, geen externe netwerkverzoeken; bestaande functionele negatieve controles blijven verplicht.

## Operationele mediane ontwerpdoelen (ms)

| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Filter + facets | 100 | 250 | 500 |
| Dashboard | 250 | 1.000 | 5.000 |
| Analyse | 500 | 2.000 | 10.000 |
| Unlock | 1.000 | 3.000 | 10.000 |
| Mock-sync | 3.000 | 20.000 | 60.000 |
| Audit | 250 | 1.000 | 5.000 |
| Merge | 1.000 | 5.000 | 15.000 |

Voorlopige operationele ontwerpdoelen voor deze benchmark, geen hardware-onafhankelijke/native UX-SLA. Exact oorspronkelijke operatieklok blijft behouden. Werkelijke UI-responsiviteit, netwerk, platform, veiligheid en capaciteit afzonderlijk bewijzen.

## Proceswatchdogs (seconden)

| Operatie | Klein | Normaal | Groot |
|---|---:|---:|---:|
| Audit, filter, dashboard, analyse, merge | 45 | 45 | 45 |
| Unlock, mock-sync | 45 | 120 | 300 |

Identiek voor baseline en kandidaat. Totale theoretische som 2 × (17 × 45 + 2 × 120 + 2 × 300) = 3.210 s = 53,5 minuten, excl. checkout/setup-node/archief/spawn-kill-overhead. Daarom uitsluitend de performancejob-watchdog in test.yml van 18 naar 60 minuten (6,5 minuten nominale marge); geen job/step verwijderd of overgeslagen en geen andere workflow gewijzigd. Dit is een begrenzing, geen verwachting dat elke run 60 minuten duurt. Geen automatische verdere verhoging; bij timeout/OOM opnieuw analyseren. De bestaande heaplimiet blijft.

## Bewijs en classificatie

- Parent registreert processMs (inclusief subprocess-start/exit); worker registreert workerMs vanaf vóór dynamische appimports tot eindrapport, plus bestaande fasecheckpoints en peak RSS (proces, geen native geheugenclaim). Iedere volledige sample bevat index, setupMs (incl. GC/vault-aanmaak/remotevoorbereiding), operationMs (bestaande klok), verificationMs (na de operatie: assertions/digest en rapportage-overhead excl. dispose), cleanupMs (dispose) en totalMs. Gemeenschappelijke fixture/import/reference-digest, intersample logging en eindrapport vallen buiten individuele totalMs maar binnen de totale procesklok; timings mogen niet als geïsoleerde productieprofielcomponenten worden gelezen.
- Worker blijft uitkomsthash per sample controleren en retourneert nu alle drie hashes en tijdrecords. Parser vereist exacte scenario-identiteit/counts, drie eindige niet-negatieve sampletijden, juiste mediaan, consistente 64-hex SHA-256-digests, tijden, bytecounts en RSS. Baseline moet versie 0.27.0 melden. Nonzero/signal/timeout/ongeldig rapport blijft onvoltooid, ook bij valide ogende stdout. Geen mediaan uit gedeeltelijke data.
- Per scenario: targetStatus met/review/not-run, regressionStatus within-threshold/review/not-compared, technicalFailed, reviewRequired, identical en deltaPercent. Digestverschil, kandidaatfout/timeout of niet-timeout baselinefout faalt de technische job. Een baseline-timeout mag het kandidaatresultaat tonen maar is onvergelijkbaar en review-open, niet PASS. >10% regressie en gemist ontwerpdoel expliciet review-open; geen automatische formele acceptatie bij technisch groene job. Samenvatting van alle 21 scenario's met volledigheid, gepaarde digests, doelen, reviews en fouten. De oude 45s-matrix blijft historisch FAIL; geen retroactieve PASS.
- [CI v0.40.0 vóór D18](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48327735335) op 0059e564effca233d05d8a358d7070641bf073bf / a2e13f5da73461d7392ff563e8b60e0c3ad2b7da: functionele job 148387353700 success 247/247 en beide Chromium, performancejob 148387353277 failure 18/21; 13 gelijke gepaarde digests, 5 kandidaat-only. Normale sync 2/3 (14,827 en 13,557 s operatie), grote unlock 1/3 (5,117 s eerste volledige operatie, 4,919 s tweede operatie zonder volledig bewijs), grote sync 0/3. Kleine unlock +17,60% review-open. [Auditdiagnose 48327735596](https://github.com/Gertjun/Films-Series-Backlog/actions/runs/48327735596) is historische vaste-revisieproef, geen 0.40.0-auditacceptatie.
- Lokale preflight: echte Node 22.16.0 policytests 6/6 PASS, inclusief echte SIGKILL-timeout, onvolledige/ongeldige/mismatching rapporten, 10%-grens en symmetrische matrix. Afzonderlijke harnessprobe op exact originele worker b6dc1b50d23078f98dd2de60d5c19b49522a5d8a en nieuwe worker 9579e39d671f05164b8b7324f5a68865f825fcc2 met test doubles, echte fixture ac1e8954afc7fa6ff8adfefe7668d48c03113007 en digest f059d8644d50c142ab7221dd3a33e98e033d9e15: alle zeven kleine scenario's 3/3 tijdrecords en gelijke oude/nieuwe digests/bytecounts; geïnjecteerde afwijkende upload bij intact lokaal resultaat afgewezen. Geen echte app/crypto/performance- of volledige lokale Node/Chromium-claim; volledige checkout niet beschikbaar. De exacte nieuwe CI blijft verplicht. Policyblob d4028ff1763ca4b26063941f7bb00cce099797ef, testblob f1e51bca41f0457c656856f0c737115a89d62561, vergelijker 73066000aba0c9d083f6d3b5f3eef8ba705f889e, workflow 61a6013d27cb304b6a9d2e1da05f84c337bd5141.

## Afzonderlijke harde capaciteitspoorten

Grote envelop 149.973.584 lokaal / 149.974.248 remote bytes. Officiële D33-release en afzonderlijke appintegratie voor lokale opslag; centrale multipart ontwerpacceptatie, implementatie, onafhankelijke security/compatibiliteit/recovery, officiële release en afzonderlijke appintegratie voor remote capaciteit. Geen in-place activatie met onbewezen oude writers. Mock-sync in memory storage bewijst geen browserquota, echte GitHub-transportcapaciteit, native geheugen of latency. 100 MB per-file grens, geen 100 MB totaalgrens. Centrale 4 MiB chunks/256 MiB complete envelope/64 chunks/64 KiB manifest blijven voorlopige T0-waarden, geen nieuw contract. Persoonlijke JSON 16 MiB/20k records, D11–D17, D23–25, D28–D33, privacy, geschiedenis, schema, fysieke platformpoorten, providerpoort en overige eerdere acceptaties ongewijzigd. Geen productie/SyncData, centrale multipartimplementatie, Corefork, fase 9, merge/release/publicatie. Test-only kandidaat: app/cache v0.40.0 en Core v1.10.0 behouden; geen runtimeversiebump.
