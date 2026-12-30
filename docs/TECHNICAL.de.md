# Technische Referenz

Das Englisch-Paket stellt Sprachinhalte, Wörterbuchergänzungen, Schreibmuster und Aufnahmen über öffentliche Study-Anbieter bereit.

## Schnittstellen

`bootstrapModule(ctx)` benötigt `study:library:provider` mit `transformationModel: "generated"`, `ingestContentPack`, `registerLookupProvider` und `deleteContentPack` sowie `study:audio:provider`. Es registriert Inhalts- und Medienanbieter, übernimmt `data/library/` und veröffentlicht `study:language:en`. Die Sprachbeschreibung enthält Paket und Startdecks; Cognis besitzt Navigation, Berechtigungen und Lernoberfläche.

Die administratorgeschützten Routen `GET`, `PUT` und `DELETE /api/v1/modules/study-language-en/config` führen die Lese-, Speicher- und Löschabläufe des Moduls aus. PUT akzeptiert `voiceId` als Zeichenfolge: leer entfernt die Vorgabe, nichtleere Werte enthalten 1–128 Buchstaben, Ziffern, Unterstriche oder Bindestriche. Der Anfragekörper ist auf 2048 Byte begrenzt. Das Modul deklariert keinen deaktivierten API-Einstiegspunkt.

Beim Start veröffentlicht das Modul den Vertrag `study-language-en:gamePack` in Version 1 über `system:contracts` für die optionale Spielübersicht und die globale Suche. `data/games.json` wählt öffentliche Transformationsgruppen und Regeln über `source.set` und `source.rule`. Nach dem Einlesen des Pakets erhält `study:library:provider.resolvePracticeForms("english", records)` die mitgelieferten Wörter und liefert kanonisch erzeugte Transformationen. Der Spieleanbieter wählt daraus die veröffentlichte Gruppe und direkte Regel; er interpretiert weder Merkmale und Sonderformen noch Endungsregeln. Ohne diesen Auflöser werden nur die eigenständigen Hafenrätsel angezeigt. Nur diese enthalten eigene Übungspaare. Alle öffentlichen und Bibliotheksspieltitel einschließlich der fokussierten Titel verwenden Namensraumschlüssel aus den XML-Sprachressourcen des Moduls und werden als lokalisierte Titel übergeben. Bei fehlendem oder leerem anderssprachigem Eintrag wird Englisch verwendet; fehlt Englisch, schlägt die Auflösung ausdrücklich fehl.

Wenn der Bibliotheksanbieter `readPracticeContent` bereitstellt, veröffentlicht das Modul zusätzlich `study-language-en:gameSource` in Version 1 mit `read(actor)`. Der Ablauf `study-language-en:readLibraryGames` durchläuft die Phasen `readContent` und `buildGames`. Die Bibliothek erhält den authentifizierten Akteur und die englische Schema-ID; sie prüft den Zugriff auf globale, persönliche und Kursinhalte und liefert kanonische Einträge und aufgelöste Transformationen. Rohdaten werden nicht zwischengespeichert. `data/library-games.json` wählt Wortformen, Lückensätze aus verknüpften transformierten Wörtern, Wort- und Satzbedeutungen aus verknüpften Definitionen, IPA-Lautschriftübungen und Satzbau anhand vorhandener Übersetzungen. Eine Lücke erfordert eine eindeutige, ganze Fundstelle der aufgelösten Wortform. Fehlende, mehrdeutige oder ungeeignete Paare werden ausgelassen; eine Sammlung braucht mindestens zwei verschiedene Paare. Meine & Kursinhalte verwenden nur persönliche und lesbare Kurskarten, dürfen aber globale Definitionen referenzieren. Die gemischten Bibliotheksspiele bevorzugen diese Karten bei der Auswahl eines Beispiels pro Antwort. Persönliche und lesbare Kursbereiche wechseln sich bei der Auswahl eines Beispiels pro Antwort vor globalen Inhalten ab. Alle geeigneten eindeutigen Paare werden ohne implizite Größenbegrenzung zurückgegeben. Der Anbieter liefert nur Spielmetadaten und Paare, keine Auswahlregeln, Kurs-IDs oder Berechtigungsdaten. Spiele erhält bei jedem Start oder Neustart einen berechtigten, nicht zwischengespeicherten Datenstand und verwendet ihn für lokale Einzelübungen im Browser ohne XP. Es verantwortet die Abgrenzung zu geteilten Räumen und Ranglistenbelohnungen. Private und kursinterne Inhalte gelangen nie in die öffentliche Sammlung. Study bleibt auch ohne das optionale Spiele-Modul oder den Live-Lesevertrag nutzbar.

Gemischte Grammatik verwendet verknüpfte transformierte Wörter aus verschiedenen Regelgruppen, ohne eine einzige Regel auszuwählen. Kontextwortschatz akzeptiert auch unveränderte Wortreferenzen und benötigt sowohl eine verknüpfte Wortbedeutung als auch eine Satzübersetzung in der gewählten Sprache. Transformierte Wörter verwenden stets die kanonisch aufgelöste Form. Satzbauspiele unterstützen auch die genaue Eingabe des vorgegebenen Satzes.

Spiele ist eine optionale Marketplace-Abhängigkeit, keine Voraussetzung für die Aktivierung. Das Sprachpaket registriert seine Study-Anbieter und veröffentlicht seine eigenen Spielverträge unabhängig davon, ob Spiele installiert oder aktiviert ist. Ein später aktiviertes Spiele-Modul kann diese Verträge ohne erneutes Laden des Sprachpakets finden.

## Konfiguration

Die optionale `voiceId` wählt erzeugte Sprache ohne Änderung der Herkunft gebündelter Aufnahmen. Einstellungen liegen über `db:executor` in der moduleigenen Tabelle `module_study_language_en_config`, überstehen Deaktivierung und Neustart und werden bei Deinstallation entfernt. Bibliotheksschema, Inhaltsmanifest, Startdecks und Referenzinventare liegen unter `data/`; diese Inventare bestimmen die Verfügbarkeit statt festgeschriebener Gesamtzahlen im Handbuch.

## Verhalten

### Inhalte und Beziehungen

`data/library/schema.json` deklariert `alphabet`, `composites`, `definitions`, `words`, `particles`, `sentences`. Datensätze besitzen stabile paketlokale IDs und Bedeutungen in vier Sprachen. Geordnete Referenzen zeigen auf echte Datensätze und bewahren die Zusammensetzungsreihenfolge. Study besitzt UUID-Auflösung, Schemaprüfung, ACLs, Importe, Schreibvorgänge und erzeugte Oberflächen. Sprachcode, unveränderliche Modul-UUID und Anleitungsabschluss-IDs sind keine Übersetzungsschlüssel.

Erzeugte Formen benötigen ein anwendbares Grundkarten-Flag und werden über das Transformationsmodell des Hosts aufgelöst. Sie sind Ansichten aus Grundidentität und Transformationspfad, keine eigenständig gebündelten Karten. Unbekannte oder unanwendbare Transformationen werden abgelehnt statt durch eine Grundform ersetzt.

### Aufnahmen und Schreibmuster

`data/audio/recordings.json` deklariert Inventarformat 2. Zweckindizes in `data/audio/indexes/` verweisen auf prüfsummengeschützte Teile in `data/audio/inventories/`; der Lader prüft Hashes und Anzahlen vor der Audiobereitstellung. `data/audio/unavailable.json` erfasst fehlende Aufnahmen. Die Zuordnung verwendet verfasste Lesung und Transformationspfad; fehlendes Transformationsaudio wird nie durch eine Grundform ersetzt. Satzkomposition verwendet Bestandteilaufnahmen. `elevenlabs-tts:synthesis` wird nur eingerichtet genutzt; die Study-Berechtigung bleibt beim Aufrufer.

Schreibmuster bewahren Strichreihenfolge und Zeichengruppen. Gebündelte Medien verwenden die autorisierten Paketressourcen des Hosts. Deaktivierung entfernt Such-, Audio- und statische Beiträge; fehlgeschlagener Start nimmt Teilregistrierungen zurück. Deinstallation erhält Lerninhalte, außer `deleteContent` ist wahr; dann wird `deleteContentPack` der Bibliothek aufgerufen.

### Wörterbuch und Referenzdaten

Free Dictionary ergänzt begrenzte englische Wortabfragen über `https://api.dictionaryapi.dev/api/v2/entries/en/`. Anfragen haben 15 Sekunden Zeit, lehnen Weiterleitungen ab und prüfen begrenzte Antworten. Geordnete Lesungen und Definitionen werden dedupliziert und auf zehn begrenzt. Open-English-WordNet-Teile behalten Quelle und Lizenz. Cognis besitzt dauerhafte Abfragecaches und Aktualisierungspläne; das Modul speichert nur unveränderliche Indizes zwischen.

### Lebenszyklus der Anleitung

Die Sprachanleitung benötigt ausdrückliche Lernsprachenauswahl und registriert sich über `study:libraryTutorials`. Der Host besitzt Ziele und Editorlebenszyklen. Erkennung navigiert nicht; ausdrücklicher Start darf Inhalte öffnen. Der Host speichert Abschlüsse je Konto und stabiler Anleitungs-ID. Zurück, Neustart und Anbieterentfernung geben Flächen ohne automatisches Kartenspeichern frei.

## Sicherheit

Bibliotheksrechte bleiben auch bei privilegierten Sprachpaketen verbindlich. Abfragen und Medien müssen im deklarierten Anbieterbereich bleiben. Wörterbuchquellen und Lizenzen bleiben an Ergebnissen; unvollständige Lesungen oder Bedeutungen werden nicht erfunden. Protokolle enthalten sichere Ereignismetadaten statt Zugangsdaten, vollständiger Nutzlasten oder privater Lerninhalte.

## Referenz

Die folgenden Implementierungs- und Datenquellen definieren den unterstützten Vertrag. Hosthandbücher erklären gemeinsame Darstellung und Persistenz.

- [bootstrap.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/bootstrap.js)
- [api/routes/config/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/routes/config/index.js)
- [api/dictionary/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/dictionary/index.js)
- [data/library/schema.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/library/schema.json)
- [data/audio/recordings.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/audio/recordings.json)
- [data/reference/manifest.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/reference/manifest.json)

- [Host-Standards für Module und Dokumentation](https://github.com/Cognis-Labs-HQ/Cognis/blob/HEAD/src/docs/standard/TECHNICAL.de.md)
