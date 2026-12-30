# ACUS Beratung – GitHub Pages

ZIP entpacken und site/index.html lokal öffnen. HTML, CSS, JS, SVG und die beiden PDF-Dateien sind direkt nutzbar. Es gibt keinen Build-Schritt und keine externen Schriftarten oder Skripte.

## Vor dem Veröffentlichen
- config.js bearbeiten. Als Empfänger ist info@acusberatung.de eingetragen. Alle sechs Links „Leistung anfragen“ nutzen diese Adresse, mit passendem Betreff und Nachricht auf Deutsch oder Englisch. Ohne Adresse bleibt das Empfängerfeld im Mailprogramm leer. Das Formular öffnet dann das lokale Mailprogramm, in dem Besucher selbst senden. Ohne Adresse speichert es nur eine Textdatei. Kein Backend, keine automatische Zustellung.
- In booking die vollständige HTTPS-Adresse einer eingerichteten Terminbuchungsseite hinterlegen. Ohne Link wird ein Terminwunsch im Formular vorbereitet. Verfügbarkeit in beiden Sprachen anpassen. Keine Geheimnisse im öffentlichen Code speichern.
- Impressum und Datenschutz (DE und EN) vor Veröffentlichung prüfen. USt.-ID DE368816847 ist eingetragen. Tatsächliche Dienstleister, Aufbewahrung und ggf. Buchungsanbieter abgleichen. B2B-Richtwert der PDF-Profile prüfen.
- Firmenname, Leistungsangebot, Skills, PDF-Profile und kostenlose Erstberatung prüfen. Vertriebsdaten und Fallbeispiele sind fiktiv. Die Demo ist in JavaScript umgesetzt, ohne Power-BI-Konto.
- Kundenreferenzen in site/referenzen.html und site/en-referenzen.html eintragen. Im Quelltext steht unter REFERENZEN eine auskommentierte Kopiervorlage. Den Abschnitt von <section bis einschließlich </section> oberhalb des Kommentars einfügen, Platzhalter vollständig ersetzen und für weitere Referenzen wiederholen. Keine vertraulichen Angaben in die öffentlichen Dateien schreiben.
- Inhalte direkt in den HTML-Dateien ändern. en- kennzeichnet Englisch. Gemeinsames Design in styles.css, Animation, Beispieldaten und Formular in app.js.

## Mit Python auf GitHub Pages veröffentlichen
1. Alle Änderungen am Webauftritt im Ordner site vornehmen. Bei einem bestehenden Projekt zuerst sichern und mit der aktuellen Version vergleichen. Der Workflow veröffentlicht nur site.
2. Unter Settings → Pages → Build and deployment als Source GitHub Actions wählen. Vorhandene konkurrierende Pages-Workflows prüfen.
3. Inhalt des ZIP ins Hauptverzeichnis des Repositorys auf dem Standardbranch main übernehmen. Wichtig sind .github/workflows/pages.yml (ggf. versteckt), update.py und site/. Bei Browser-Uploads die Workflow-Datei ggf. über Add file → Create new file mit dem vollständigen Pfad anlegen.
4. Unter Actions → ACUS Pages den Lauf prüfen oder mit Run workflow starten. Den angezeigten Pages-Link öffnen und unter Dashboard den Datenstand prüfen. Bei anderem Branchnamen main im Workflow anpassen.
5. Die Bahnkarte vergleicht sieben DB-Fernverkehrsbahnhöfe im Zeitraum 2015–2024. stations.json enthält Name, Kartenposition in Prozent, EVA-Nummer, Ankunfts- und Abfahrtsquoten. Quelle https://dserver.bundestag.de/btd/21/025/2102573.pdf ab S. 3. Python erzeugt site/rail-data.js aus den Jahresdaten.
6. Kein API-Key erforderlich. Der Workflow ersetzt die vorherige DB-Timetables-Variante. Für die sieben Stationen fragt Python die öffentliche DBF-JSON-Schnittstelle v3 ab. Quelle und Abrufregeln https://dbf.finalrewind.org/ . Höchstens ein Abruf pro Bahnhof und Minute und zehn insgesamt pro Minute. Keine unmittelbar wiederholten manuellen Läufe starten.
7. Geplant zur Minute 07, 22, 37 und 52. GitHub kann Läufe verschieben oder bei Inaktivität deaktivieren. Bei privaten Repositories Actions-Kosten beachten. Nach Veröffentlichung auf Aktuelle Abfahrten klicken. Sichtbare Seiten prüfen alle zwei Minuten die lokale current.json. Nach 30 Minuten steht Archiv. Bei fehlenden DBF-Daten bleibt der historische Vergleich verfügbar. Die HTML-Einzelvorschau enthält keine Livewerte.
8. Ausgewertet werden gelistete ICE/IC/EC mit planmäßiger Abfahrt in den folgenden 60 Minuten ab Abruf, Berliner Ortszeit. Die DBF-Tafel kann kürzer sein und ausgefallene Züge fehlen. Ausfälle und fehlende Prognosen bleiben außerhalb des Prozentwerts. Momentaufnahme, keine amtliche Statistik. Nicht direkt mit historischen Ankunftsquoten vergleichbar.
9. Python 3.11+ mit Zeitzonendaten. Im Projektordner python3 update.py ausführen oder den geplanten Lauf abwarten. Bei Abrufproblemen Warnungen in Actions prüfen. Keine externen Browseranfragen außer beim bewussten Öffnen der Quellenlinks.

## Vertriebsdemo



atlas.js enthält alle Simulationsdaten und Berechnungen. Karte und Positionen sind schematisch. Es werden keine realen Umsatzdaten, Besucherdaten oder Standortdaten abgerufen. Der Cookie-Hinweis nutzt sessionStorage (acus-notice) nur zum Ausblenden im aktuellen Tab. Das Hosting kann technische Zugriffsdaten verarbeiten. Bei Änderungen an Hosting, Formular oder Tracking die Datenschutzhinweise erneut prüfen.

## Netzradar
network.py ruft vor jedem Pages-Build die öffentliche Statusliste https://www.cloudflarestatus.com/api/v2/components.json ab. Nur Standorte der sieben geografischen Gruppen zählen. Jeder Standort hat das gleiche Gewicht. Die Prozentzahl zeigt den momentanen Anteil mit dem Status operational. Wartung ist getrennt von degraded_performance, partial_outage und major_outage. Dies ist keine Verkehrsmessung und kein Verfügbarkeitsverlauf. Der Zeitstempel stammt von der Quellseite. Wenn sie nicht erreichbar ist, bleibt der mitgelieferte Stand erhalten. Der Browser fragt nur das eigene network.json ab. Lokal mit python3 network.py aktualisieren. Die Einzeldatei zeigt den gespeicherten Stand.

## Internet Radar
pulse.py läuft zusammen mit den anderen Python-Skripten im 15-Minuten-Zeitplan. Keine API-Schlüssel erforderlich. Der Browser prüft auf GitHub Pages die eigene pulse.json alle zwei Minuten.
Die eigenständige Vorschau enthält archivierte Daten. Die veröffentlichte Karte nutzt die öffentliche Länderstatistik https://www.blocklist.de/en/statistics.html ohne API-Key. Sie zeigt die zehn höchsten ASN/IP-Zähler sowie gesondert Uhrzeiten der letzten Einträge. Keine DDoS-Einzelereignisse, keine Verortung von Personen. Die Ortsmarken sind schematisch. Unbekannte Ländercodes erscheinen nur in der Liste. Keine Rohdaten werden veröffentlicht. Der Zeitstempel bezeichnet den Abruf, nicht den letzten Angriff. Bei Ausfall erscheint der Archivstand vom 26.12.2026.
Lokaler Test mit python3 pulse.py im Projektverzeichnis. In GitHub Actions nach dem ersten Lauf auf Warnungen prüfen. Die öffentliche pulse.json enthält unter security die aktuellen Zähler oder bei Ausfall null und eine Archivkopie. Der Internetverkehr wird separat über IXP Manager abgefragt. Für die Veröffentlichung die Nutzungsbedingungen der Datenquellen prüfen.

Für Internetverkehr werden INEX, BNIX und FL-IX abgefragt. Tagesreihen ohne verwertbare Werte oder mit einem Spitzenzeitpunkt älter als 26 Stunden werden ausgeblendet. Der sichtbare Zeitstempel gibt den Abruf an.

Direktkontakt auf der Startseite und im Impressum in beiden Sprachen pflegen. Projektanfragen gehen an info@acusberatung.de, Buchhaltung an buchhaltung@acusberatung.de.
