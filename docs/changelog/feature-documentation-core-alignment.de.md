# Dokumentation und Hostverträge

**Feature-Zweig:** feature-documentation-core-alignment

## Gemeinsame Beitragsstruktur

Die Hinweise für Mitwirkende folgen der zusammengeführten X-SSO-Grundlage; modulspezifische Anforderungen stehen in einem eigenen Abschnitt. Autorenvorlagen und Dokumentationsprüfung verwenden dieselbe rollenspezifische Struktur. XML-Dateien verwenden vier Leerzeichen zur Einrückung, ohne Übersetzungswerte zu ändern. Die Prüfung der Routenmetadaten verlangt ausdrückliche Pfad- und Zugriffsangaben; vorhandene modulspezifische Sicherheitsprüfungen bleiben erhalten.

## Rollenspezifische Autorenvorlagen

Die Autorenvorlagen nennen README, USAGE und TECHNICAL im Titel und in sichtbaren Anweisungsmarkern. Jeder Abschnitt erklärt Zielgruppe und benötigten Inhalt. Die Validierung lehnt unvollständige Autorenmarker in veröffentlichten Dokumenten einschließlich Kommentaren und Codebeispielen ab; Tests verhindern wiederholte oder dem falschen Dokumenttyp zugeordnete Hinweise.

## Modulspezifische Dokumentation

Info, Anwendung und technische Referenz beschreiben konkrete Aufgaben, Einrichtung, öffentliche Schnittstellen und Betriebsgrenzen dieses Moduls in allen vier Sprachen. Die Anwendung enthält Abläufe und erwartete Ergebnisse, die Referenz Administratorfelder, installierte Befehlssyntax und eigene Quelldateien. Marketplace-Links führen zum selben Paket. Prüfungen lehnen allgemeine Fülltexte ab und vergleichen dokumentierte Felder und Befehle mit Manifest und realer CLI-Registrierung.

## Strukturierte Dokumentation

Info, Anwendung und Technik bilden vollständige lokalisierte Dokumentfamilien im Modulmanifest. Einführung, praktische Abläufe und aktuelle API-/Konfigurationsverträge besitzen eigene Ansichten. Strikte Gliederungs-, Verweis- und Dateinamenprüfungen laufen in eigenständigen Tests und CI. Quelldateilinks folgen dem Standardzweig; Änderungslinks behalten kurze Commitbezeichnungen.

## Gatewaydiagnosen

Laufzeitdiagnosen verwenden das Logging-Gateway des Hosts und dessen Ausgaberichtlinie. Befehlsberichte nutzen Terminalausgaben. Die Prüfung nativer Konsole umfasst Modul-JavaScript einschließlich Aliasen und berechneter Zugriffe. Anbieterlebenszyklen, Berechtigungen und Anleitungsabschluss-IDs bleiben erhalten.

## Aussagekräftige Bindungsnamen

Die Syntaxbaumprüfung erfasst JavaScript- und TypeScript-Quelltext, Werkzeuge, Tests und Testdaten ohne Altbestands- oder Dateiausnahmen. Sie prüft Laufzeitbindungen, Signaturparameter, private Mitglieder sowie eigene zusammengesetzte Typ- und Methodennamen. Übliche Kurzformen bleiben als direkte Namen wie `db`, `this.db`, `args` und LDAP-`dn` zulässig. Zusammengesetzte Namen schreiben andere Kurzformen als Maßeinheiten aus, auch bei übernommenen Bezeichnern: `DatabaseExecutor`, `KeyringDatabaseExecutor`, `createDatabaseExecutor`, `baseDistinguishedName` und `registerStaticDirectory`. Undurchsichtige Kurzformen, nummerierte Platzhalter und verwendete ignorierte Bindungen lassen die Prüfung fehlschlagen. Ein ungenutztes, nicht exportiertes `_`, `id` und arithmetische `i`/`j`/`k`-Zähler behalten ihre festgelegten Rollen. Generische Typparameter, kanonische Abhängigkeits- und Plattformnamen sowie öffentliche Nutzdatenschlüssel behalten ihre Verträge. Eigene API-Deklarationen, Importe, Exporte und Aufrufer verwenden denselben Namen; reine Umbenennungsaliase einschließlich Typaliasen schlagen fehl. Regressionstestfälle sichern die Unterscheidung direkter und zusammengesetzter Namen sowie kanonische Plattform-APIs. Lokalisierte Handbücher, Beitragsrichtlinien, Modulversionen, Sperrdateien und Paketprüfsummen sind synchronisiert. Maßeinheiten wie `ms`, `sec`, `px`, `rad` und `deg` bleiben in zusammengesetzten Namen abgekürzt. Zeit- und Pixelangaben verwenden wieder Formen wie `INVITE_EXPIRY_MS`, `timeoutMs` und `widthPx`. Regressionstestfälle sichern die Einheitenausnahme, ohne undurchsichtige benachbarte Wörter zuzulassen.

## Änderungen

- [8cf705a](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/8cf705a517b08306ab14c312a18810db52fa6293)
- [d775450](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/d775450e8570dd9246f87075309ff357de16bef7)
- [a1a8bd1](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/a1a8bd1504f8f035d6c1d7620c353bf231c4e86a)
- [7604293](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/76042930779787849a91b697dcc2de869e89232c)
- [51c8df2](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/51c8df2722df4156cc68dfe3d00fb0214cebd099)
- [55b6356](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/55b6356689dd689b1377473738b86fe472a564bc)
- [8048957](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/80489571020c856d9caf6b74ebaac7e599e9b863)
- [349a530](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/349a530307afb663405336e00f2d519643419f04)
- [466cfd1](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/466cfd1e1ceda97655662e2fc7547997b0cb782d)
