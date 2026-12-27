# Verse Console (Console de bord)

[English](README.md) | [Français](README.fr.md) | **Deutsch** | [Español](README.es.md)

Ein lokales Web-Dashboard für Star Citizen. Es liest und steuert die offizielle lokale API des Spiels (`GameTelemetryService`, 127.0.0.1:2942) und kann starcitizen-api.com abfragen. Kostenlos, inoffiziell, nur für den persönlichen und nicht kommerziellen Gebrauch.

**Die Oberfläche gibt es derzeit nur auf Französisch.** Schaltflächen werden unten auf Französisch mit Übersetzung genannt.

## Installation
Nur Windows.

1. `ConsoleDeBord.exe` aus dem [neuesten Release](https://github.com/Rj45n/-verse-console/releases/latest) herunterladen und doppelklicken. Die Oberfläche öffnet sich von selbst; **Quitter** (Beenden) stoppt sie.
2. Im Spiel unter Options, dann Comms, FOIP, VR & Head Tracking die Option Game Telemetry einschalten, und Game Telemetry Actions, damit die Tasten funktionieren. Die Passphrase in die Konsole einfügen.
3. Auf *Télécharger les données* (Daten herunterladen, etwa 200 MB, einmalig) klicken, um Karte, Missionen und Schiffsdaten zu erhalten.

Die Datei ist nicht signiert. Windows SmartScreen kann daher „Der Computer wurde durch Windows geschützt“ anzeigen. Du kannst auch den Quellcode ausführen oder die Datei selbst erstellen.

Demo ohne das Spiel: `ConsoleDeBord.exe --demo --port 8643`

## Funktionen
- **Cockpit**: Schiffsstatus, Treibstoff, Warnungen und ein Hologramm des geflogenen Schiffs. Optionen mit durchgezogenem Rahmen sind anklickbar und senden einen Befehl pro Klick. Gepunktete sind nur Anzeigen. Energie, Triebwerke oder IFCS abzuschalten erfordert einen zweiten Klick.
- **Pupitre** (Bedienpult): Werte und große Tasten passend zur Lage (gelandet, Flug, Quantum, Kampf, Bergbau, Bergung, Scan, zu Fuß), Check vor dem Start, Einnahmen der Sitzung und Timer.
- **Warnungen**: Rakete, Hülle, Schilde, Treibstoff, Sauerstoff, Waffenstillstandszone, Ankunft. Auf Wunsch mit französischer Sprachausgabe. Sie senden nie einen Befehl.
- **Smartphone oder Tablet**: *Téléphone ou tablette* im Pupitre öffnet einen WLAN-Zugang mit Einmalcode. Er ist standardmäßig aus und schließt sich mit der Konsole. Das Gerät sieht weder Passphrase noch Schlüssel und kann weder den Schleudersitz noch die Selbstzerstörung auslösen. Die Verbindung ist nicht verschlüsselt, nutze sie nur im eigenen Netz.
- **Android-Tablet per USB**: Zugang öffnen, dann *Relier en USB* (Per USB verbinden) klicken. Nötig ist Googles adb-Werkzeug (Ordner `platform-tools` neben dem Programm).
- **Mini-Fenster**: das Pupitre über dem Spiel, in Chrome oder Edge. Das Spiel im randlosen Fenstermodus starten.
- **Karte**: öffentliche Orte aus dem Star Citizen Wiki. Die Position ist der vom Spiel genannte Ort, keine genaue Koordinate.
- **Missionen**: seit Spielstart angenommene Aufträge und ein öffentlicher Katalog, standardmäßig auf deinen Standort begrenzt. Angenommen werden Aufträge weiterhin im mobiGlas.
- **Pilot**: Vitalwerte in Echtzeit und getragene Ausrüstung. Einzelseite für einen zweiten Bildschirm: http://127.0.0.1:8642/?bio
- **Bilder**: von Spielern im Spiel aufgenommen und unter freien Lizenzen im Star Citizen Wiki veröffentlicht, mit Nennung der Urheber. Eine Schaltfläche lädt sie herunter (240 MB).
- **Eigenes 3D-Modell**: eine GLB-, OBJ- oder STL-Datei für das geflogene Schiff laden. RSI bietet Modelle im [Fankit](https://robertsspaceindustries.com/en/fankit) an (Konto nötig, Bedingungen zu akzeptieren).

## Grenzen
- Das Spiel sendet nur den Gesamtzustand der Hülle und Warnungen, nie das beschädigte Teil. Für die echten Schäden *Voir l'hologramme du jeu* (Hologramm des Spiels zeigen) klicken und das Hologramm im Spielfenster auswählen. Das Bild wird weder gespeichert noch gesendet.
- Das Spiel sendet keinen Ruf. Du kannst deinen Rang selbst eintragen.
- Ausrüstung und Aufträge werden aus `Game.log` gelesen, nur lesend und nur für deine Figur. Dieses Protokoll gehört nicht zur offiziellen API. `--sans-log` schaltet das ab.
- Ein Befehl wird nur bei einem Klick gesendet. Die SDK-Lizenz verbietet Automatisierung.
- Die API kann sich mit jedem Spiel-Update ändern.

## Daten und Privatsphäre
Deine Spieldaten bleiben auf diesem PC und auf den Geräten, die du selbst verbindest. Die Seite ist nur von diesem Computer aus erreichbar, solange du den Zugang für das Smartphone nicht öffnest. Passphrase und Schlüssel werden von Windows verschlüsselt in `secrets.dat` abgelegt (`%LOCALAPPDATA%\ConsoleDeBord` oder neben dem Programm). *Oublier* (Vergessen) löscht sie. Suchen im Tab *Base de données* gehen an starcitizen-api.com. Die Downloads von Daten und Bildern kontaktieren GitHub und das Star Citizen Wiki, immer als Ganzes, und verraten daher nie, was du fliegst oder trägst.

## Aus dem Quellcode
Windows, Python 3.12.

```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python serveur.py
.venv\Scripts\python test_serveur.py
```

Ausführbare Datei erstellen: `pip install pyinstaller`, dann `python construire.py`. Das Ergebnis liegt in `dist/`.

## Quellen und Rechtliches
Der eigene Code des Projekts steht unter der MIT-Lizenz (`LICENSE`). Sie gilt nicht für die unten genannten RSI-Dateien, die ihre eigene Lizenz behalten.

Kostenloses, inoffizielles und unabhängiges Fanprojekt. Es wird von Roberts Space Industries oder Cloud Imperium Games weder gebilligt noch unterstützt. Star Citizen ist eine Marke von Cloud Imperium.

- `proto/` und `gen/`: Schemas aus dem Star Citizen SDK von RSI, unter der Lizenz in `proto/LICENSE`. `gen/` ist aus `proto/` erzeugter Code, ohne weitere Änderung.
- Karte, Missionen, Schiffs- und Ausrüstungsdaten: aus StarCitizenWiki/scunpacked-data und api.star-citizen.wiki. Die Quelle nennt keine Lizenz, daher sind diese Dateien weder in diesem Repository noch in der ausführbaren Datei enthalten. Die Konsole lädt sie auf Wunsch herunter (`donnees.py`).
- Bilder: Star Citizen Wiki, CC BY-SA, CC BY oder CC0, Urheber unter jedem Bild. Sie sind nicht in diesem Repository.

## Fragen, Fehler und Datenschutz
Öffne ein Ticket im Tab *Issues*. Füge dort nie deine Passphrase oder deinen Schlüssel ein. Bitte wende dich wegen dieses Werkzeugs nicht an RSI.
