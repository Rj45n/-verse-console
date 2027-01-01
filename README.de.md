# Verse Console (Console de bord)

[English](README.md) | [Français](README.fr.md) | **Deutsch** | [Español](README.es.md)

**Der zweite Bildschirm für dein Schiff.** Verse Console bringt dein Star-Citizen-Cockpit auf einen weiteren Monitor, ein Tablet oder dein Smartphone: Schilde, Treibstoff und Vitalwerte live, eine Karte, die dir folgt, Missionen in deiner Nähe und große Tasten, die im Spiel wirken.

**[Für Windows herunterladen](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe)** (eine Datei, keine Installation, kostenlos)

![Cockpit mit Hologramm des Schiffs](captures/cockpit.png)

![Spielmodi im Bedienpult, hier Bergbau](captures/modes.png)

| Bedienpult | Pilot |
|---|---|
| ![Bedienpult](captures/pupitre.png) | ![Pilot](captures/pilote.png) |
| **Karte** | **Missionen** |
| ![Karte](captures/carte.png) | ![Missionen](captures/missions.png) |
| **Team** | **Handel** |
| ![Team](captures/equipe.png) | ![Handel](captures/commerce.png) |
| **Handy oder Tablet** | **OBS-Anzeige** |
| ![Handy oder Tablet](captures/tablette.png) | ![OBS-Anzeige](captures/obs.png) |
| **Bergbau** | **Verkaufen und raffinieren** |
| ![Bergbau](captures/minage.png) | ![Verkaufen und raffinieren](captures/raffinage.png) |
| **Expertenmodus** | **Transport** |
| ![Expertenmodus](captures/expert.png) | ![Transport](captures/transport.png) |

![Ein Bergbauturm der MOLE im Bedienpult](captures/tourelle.png)

![Frachtraum und beste Raffinerien](captures/soute.png)

![Frühere Sitzungen](captures/sessions.png)

![Baupläne](captures/plans.png)

![Warnungen](captures/alertes.png)

![Verlauf](captures/historique.png)

![Einkauf](captures/achats.png)

![Anzeige anordnen](captures/rangement.png)

<sub>Aufnahmen aus dem Demomodus mit Beispieldaten, englische Oberfläche. Bilder aus dem Star Citizen Wiki, von der Oberfläche zugeschnitten: Schiff von [Weehamster](https://starcitizen.tools/File:Cutlass_Black_in_space_-_Above.jpg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), Ausrüstung von [LordMcKay](https://starcitizen.tools/File:OverlordSetGilded.png) (CC0), [Elto](https://starcitizen.tools/File:Survivalist_heavy_helmet_gold.png) und Weehamster ([1](https://starcitizen.tools/File:Beacon_US_Base_-_SCT_BG.jpg), [2](https://starcitizen.tools/File:CSP-68H_Backpack.png)) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Die Aufnahmen von Cockpit und Pilot stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).</sub>

## Darum lohnt es sich
- **Es folgt deinem Spiel.** Gelandet, im Quantumflug, im Kampf, beim Bergbau oder zu Fuß: Werte und Tasten wechseln von selbst. Oder wähle deinen Spielmodus: Kampf, Bergbau, Transport, Bergung oder Erkundung.
- **Es warnt rechtzeitig.** Rakete, ausgefallene Schilde, wenig Sauerstoff oder Treibstoff: auf dem Bildschirm und auf Wunsch per Stimme.
- **Es trägt die Farben deines Schiffs.** Bernstein für Drake, Cyan für Crusader, Grün für Anvil, mit Hologramm des geflogenen Schiffs.
- **Es geht auch im Team.** Ein Code verbindet die Konsolen deiner Freunde: Treffpunkt, Hilferuf, Checkliste, gemeinsamer Countdown und Beuteteilung.
- **Es spricht deine Sprache.** Deutsch, Englisch, Französisch oder Spanisch, übernommen aus den Spieleinstellungen.
- **Du behältst die Kontrolle.** Es nutzt die offizielle lokale API, deine Telemetrie bleibt bei dir, und ohne deinen Klick wird nichts an das Spiel gesendet.

Kostenlos und inoffiziell, nur für den persönlichen und nicht kommerziellen Gebrauch. Liest `GameTelemetryService` (127.0.0.1:2942) und kann starcitizen-api.com abfragen.

## Neuigkeiten
- **1.15.1**: Erstellt das Spiel eine neue Passphrase, übernimmt die Konsole sie von selbst. Quantum-, Scan-, Abbau- und Bergungsmodus: Ein zweiter Klick verlässt den Modus, und die Quantum-Schaltfläche ist in jedem Flugmodus da. Neue Schaltfläche *Erweitertes HUD*.
- **1.15.0**: Die Konsole zieht in Windows ein. Ein Symbol neben der Uhr zum Öffnen, Aktualisieren oder Beenden. Sie kann sich beim Spielstart öffnen, sich auf deinem zweiten Bildschirm wieder öffnen und während des Spiels auf Tastenkürzel reagieren. Eine Startanleitung in vier Schritten mit Häkchen und eine Schaltfläche *Durchsuchen* für den Spielordner.
- **1.14.2**: Du kannst jetzt den Spielordner wählen: Klicke oben links auf die Verbindungsschaltfläche, dann auf *Spielordner*. Ein defektes oder getrenntes Laufwerk verhindert den Start der Konsole nicht mehr.
- **1.14.1**: Sauerstoff heißt jetzt Blutsauerstoff: Das Spiel sendet den Vorrat des Anzugs nicht. Ein Wert, den das Spiel nicht sendet, wird auf allen Bildschirmen als „–“ angezeigt, nie als 0 %. Neue Schaltfläche *Problem melden*: Sie erstellt einen Bericht ohne persönliche Daten, den du prüfst und selbst sendest.
- **1.14.0**: Mein Frachtraum: In einem Turm der MOLE kann die Konsole das Cargo-Feld auf deinem Bildschirm lesen (Erze, Qualität, Menge), dann Raffinerien vergleichen und den Wert der Ladung schätzen. Jede Spielsitzung wird mit Geld, Schiffen, Erzen und Verlauf gespeichert, ältere werden aus den Spielprotokollen rekonstruiert. Das Bergbau-Werkzeug zeigt auch, welche Erze im selben Felsen stecken, und ein Hinweis erscheint, wenn das Spiel keine Daten mehr sendet.
- **1.13.3**: Bergbautürme wie die der MOLE haben eigene Tasten im Bedienpult: Laser, Module, Scan und Radar-Ping. Das Bergbau-Werkzeug öffnet sich dort von selbst.
- **1.13.1**: Lange Listen haben jetzt ein Suchfeld, und Abbauorte sind vom nächsten zum entferntesten sortiert. Der Bergbau geht von deinem Standort aus, oder vom letzten bekannten Ort, wenn das Spiel im Menü ist.
- **1.13.0**: In Herstellung und Bergbau zeigt jedes Erz jetzt, wo es zu finden ist: die besten Orte, die nächsten zuerst. Das Bedienpult bietet Spielmodi: Kampf, Bergbau, Transport, Bergung oder Erkundung, im Schiff und zu Fuß. Tasten, Werte und Werkzeuge passen sich an.
- **1.12.0**: Die Konsole kann sich jetzt selbst aktualisieren. Wenn du zustimmst, sucht sie beim Start nach einer neuen Version, prüft die Datei, installiert sie und startet neu. Du musst nicht mehr zuerst auf Beenden klicken: Eine neuere Version schließt die ältere und übernimmt.
- **1.11.0**: Neuer Expertenmodus im Bedienpult: alle Schiffssysteme, die Schilde Seite für Seite und die Waffen auf einer Tafel, mit großen Ein/Aus-Tasten für Schiff, Schubdüsen, Waffen und Schilde.
- **1.10.0**: Neue Ansicht Herstellung. Suche einen Bauplan und sieh die Missionen, die ihn geben können, von der nächsten bis zur fernsten, mit Ort, Entfernung und Sprüngen. Die Missionstitel folgen der Sprache deines Spiels.
- **1.9.4**: Bilder für 10 weitere Modelle: Constellation Taurus, Vanguard Harbinger und Sentinel, Idris-M, M50, Lynx, MTC, Cyclone MT, Storm und Storm AA. Die Taste unten auf der Seite lädt sie herunter.
- **1.9.3**: Bodenfahrzeuge: Das Cockpit öffnet sich von selbst und zeigt dein Fahrzeug, auch wenn das Spiel nur dessen Namen sendet. Kein Bild deines Schiffs? Füge ein eigenes Foto hinzu, das Tablet zeigt es ebenfalls.
- **1.9.2**: Geschütztürme, nach dem Test im Spiel: Visiereinstellungen sind im Navigationsmodus ausgegraut, weil das Spiel sie dort ignoriert. Das Bedienpult öffnet sich von selbst, wenn du einen Turm betrittst. Taste „Einzelnes Visier“ umbenannt. Eine offene Seite lädt sich nach einem Update selbst neu.
- **1.9.1**: Geschütztürme: Das Bedienpult erkennt deinen Turm und zeigt Schilde, Hülle, bereite Waffen und Visiereinstellungen. Der falsche Alarm wegen wenig Wasserstoff im Turm ist weg.
- **1.9.0**: Verschiebbare und ausblendbare Felder, optionaler Hinweis auf neue Versionen und Hilfe beim Einschalten von Game Telemetry.
- **1.8.0**: Einkauf: wo es Schiffe, Waffen, Rüstungen, Komponenten und andere Artikel gibt, wo man Schiffe mietet und was du dir leisten kannst.
- **1.7.0**: Verlauf deiner Tode mit der Minute davor und deiner Schiffe: Zeit an Bord, Flugzeit, Sprünge und Verluste.
- **1.6.0**: Einstellbare Warnungen: Stimme, Ton, beides, nur Anzeige oder nichts, mit eigenen Schwellen, Testknopf und Wiederholung ernster Warnungen. Abgelaufene Timer sind jetzt auch ohne Stimme zu hören.
- **1.5.0**: Baupläne: Materialien, Herstellungszeit und Missionen, die sie vergeben können, mit Materialliste. Neue Baupläne werden markiert, sobald das Spiel sie meldet. Die Konsole zeigt jetzt an, wenn das Spiel verbunden ist, aber keine Daten mehr sendet.
- **1.4.0**: Bergbau: Vorkommen an der Radarsignatur erkennen, Erze nach Ort, Preise für Roherz und Raffiniertes, beste Raffinerie und Raffinerie-Timer. Bodenfahrzeuge werden am Sitz erkannt. Hinweis zur Nachtsicht; Schussmodus in der Navigation ausgeblendet, wo er nichts bewirkt.
- **1.3.1**: Die Seite friert bei Verbindungsabbruch nicht mehr ein: Sie zeigt ihn an und verbindet sich selbst neu. Pilotensitz wird sofort beim Hinsetzen erkannt.
- **1.3.0**: Team-Bildschirm; Handelsrouten und Preise; OBS-Anzeige; QR-Code, optional gespeicherter Zugang und Verbindungshinweise fürs Tablet.
- **1.2.0**: Technisches Protokoll, Flugbuch, eigene Tasten, Reserven, diskreter Modus; Vollbild und dauerhaft eingeschalteter Bildschirm auf Tablets; Tasten für gekoppelten Modus und Navigationsmodus korrigiert.
- **1.1.0 bis 1.1.2**: Oberfläche auf Deutsch, Englisch, Französisch und Spanisch, passend zur Spielsprache; Beschriftungen im Cockpit nicht mehr abgeschnitten.
- **1.0.0**: Erste Version.

Alle Downloads findest du auf der [Release-Seite](https://github.com/Rj45n/-verse-console/releases).

## Installation
Nur Windows.

1. `ConsoleDeBord.exe` aus dem [neuesten Release](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe) herunterladen und doppelklicken. Die Oberfläche öffnet sich von selbst; **Beenden** stoppt sie.
2. Im Spiel unter Options, dann Comms, FOIP, VR & Head Tracking die Option Game Telemetry einschalten, und Game Telemetry Actions, damit die Tasten funktionieren. Die Passphrase in die Konsole einfügen.
3. Auf *Daten herunterladen* (etwa 200 MB, einmalig) klicken, um Karte, Missionen und Schiffsdaten zu erhalten.

Die Datei ist nicht signiert. Windows SmartScreen kann daher „Der Computer wurde durch Windows geschützt“ anzeigen. Du kannst auch den Quellcode ausführen oder die Datei selbst erstellen.

Demo ohne das Spiel: `ConsoleDeBord.exe --demo --port 8643`

## Funktionen
- **Cockpit**: Schiffsstatus, Treibstoff, Warnungen und ein Hologramm des geflogenen Schiffs. Optionen mit durchgezogenem Rahmen sind anklickbar und senden einen Befehl pro Klick. Gepunktete sind nur Anzeigen. Energie, Triebwerke oder IFCS abzuschalten erfordert einen zweiten Klick.
- **Windows und Tastenkürzel**: unten auf der Seite. Anfangs ist alles aus, außer dem Öffnen des Fensters an derselben Stelle. Die Kürzel wechseln den Bildschirm, zeigen die Konsole oder rufen dein Team um Hilfe; sie drücken nie eine Taste im Spiel. Der Hilferuf alarmiert dein Team, ohne deine Position zu nennen; danach schreibst du, wo du bist.
- **Bedienpult**: Werte und große Tasten passend zur Lage (gelandet, Flug, Quantum, Kampf, Bergbau, Bergung, Scan, Geschützturm, zu Fuß), Check vor dem Start, Einnahmen der Sitzung und Timer.
- **Spielmodi**: Wähle oben im Bedienpult, was du vorhast. Die Wahl gilt im Schiff und zu Fuß, und jedes Gerät merkt sich seine eigene. *Kampf*: Schilde Seite für Seite, Waffen und zu Fuß die getragenen Waffen und MedPens. *Bergbau*: Radarsignatur, Fundorte des Erzes und was hier abbaubar ist. *Transport*: laufende Aufträge, lohnende Routen und Ladebereich. *Bergung*: wo du am besten verkaufst. *Erkundung*: Treibstoff, Scan und die nächsten Stationen. *Automatisch* folgt dem Schiff von selbst.
- **Expertenmodus**: im Bedienpult, eine Tafel für die Schiffsenergie. Sieh, welche Systeme an sind oder warnen, die Schilde Seite für Seite und die Waffen, und schalte Schiff, Schubdüsen, Waffen und Schilde ein oder aus. Das Spiel übermittelt die Energieverteilung zwischen den Modulen noch nicht.
- **Warnungen**: Rakete, Hülle, Schilde, Treibstoff, Sauerstoff, Waffenstillstandszone, Ankunft. Auf Wunsch mit Sprachausgabe. Sie senden nie einen Befehl. Wähle für jede: Stimme, Ton, nur Anzeige oder nichts, und stelle bei zehn die Schwelle ein. Ernste Warnungen können sich wiederholen.
- **Verlauf**: jeder Tod mit Ort, wahrscheinlicher Ursache und der letzten Minute als Kurven (Hülle, Schilde, Gesundheit, Sauerstoff, Geschwindigkeit), dazu für jedes Schiff Zeit an Bord, Flugzeit, Sprünge und Verluste. Ältere Tode und Verluste stammen aus dem Spielprotokoll. Das Spiel nennt die Todesursache nicht, die Konsole leitet sie ab. Alles bleibt auf deinem PC, ohne die Namen anderer Spieler.
- **Frühere Sitzungen**: im Bedienpult, jede Sitzung mit Ergebnis, Flugzeit, Schiffen, Erzen, Aufträgen, Toden und Verlauf, als CSV exportierbar. Eine Sitzung endet nach einer halben Stunde ohne Spiel. Sitzungen ohne die Konsole werden aus den Protokollen des Spiels rekonstruiert, ohne verdientes Geld, Erze und Zeit an Bord. Alles bleibt auf deinem PC (`donnees/sessions.db`), ohne deinen Kontostand und ohne die Namen anderer Spieler.
- **Einkauf**: wo es rund 3.000 Artikel gibt (Schiffe, Waffen, Rüstungen, Komponenten, Bergbauausrüstung, Kleidung) und wo man Schiffe mietet, der günstigste Ort zuerst. Filtere nach Abteilung, System oder Budget. Die Preise erfassen Spieler auf UEX, ihr Alter wird angezeigt. Die ganze Liste wird auf Klick geladen: Deine Suchen und dein Kontostand verlassen nie deinen PC.
- **Deine Anordnung**: Verschiebe die Felder von Cockpit und Bedienpult durch Ziehen oder mit Pfeilen, wechsle ihre Spalte oder blende sie aus. Jedes Gerät behält seine eigene.
- **Neue Versionen**: Wenn du zustimmst, fragt die Konsole GitHub beim Start (höchstens einmal pro Stunde) nach der neuesten Versionsnummer, installiert sie und startet neu. Das passiert nie mitten in einer Sitzung: Stattdessen erscheint eine Taste. Die Datei muss von dieser Seite stammen, dem von GitHub genannten SHA-256-Fingerabdruck entsprechen und im Test richtig starten, sonst wird nichts ersetzt. Du kannst dich auch nur informieren lassen oder ganz ablehnen.
- **Einfachere Einrichtung**: Bei geschlossenem Spiel schaltet ein Klick Game Telemetry in den Spieleinstellungen ein und sichert zuvor die alte Datei bei den Daten der Konsole. Ein weiterer Klick übernimmt die Passphrase des Spiels ohne Kopieren. Diese Sicherung enthält die Passphrase: Gib sie nicht weiter.
- **Hilferuf**: im Bedienpult, kopiert eine Nachricht mit Ort, Gesundheit und Schiffszustand. Du fügst sie selbst ein, zum Beispiel in Discord: Die Konsole sendet nichts.
- **Eigene Tasten**: *Tasten anpassen* sortiert, entfernt oder ergänzt jeden Spielbefehl, je nach Situation. Die Einstellung bleibt auf dem Gerät.
- **Spielverlauf**: Warnungen, Ankünfte und Landungen der Reihe nach.
- **Problem melden**: unten auf der Seite, erstellt eine Textdatei mit der Version, den vom Spiel gesendeten Werten neben den angezeigten, den Vitalwerten der letzten zehn Minuten und dem technischen Protokoll. Du liest sie und sendest sie selbst: Nichts geht von allein hinaus. Ohne Handle, Guthaben, Ort oder Passphrase. Das Protokoll bleibt auf diesem PC (`journal.log`, höchstens 600 KB).
- **Team**: Ein Code verbindet die Konsolen deiner Freunde. Treffpunkt und Hilferuf („Zu Hilfe kommen“ öffnet die Karte am Ort), Einsatzplan mit Rollen und Checkliste, gemeinsamer Abflug, Beute teilen.
  - Nachrichten werden mit dem Teamcode verschlüsselt (AES-256) und laufen über das öffentliche Relais [ntfy.sh](https://ntfy.sh), das deine IP-Adresse, aber nicht den Inhalt sieht und sie 12 Stunden aufbewahrt. Es wird nur kontaktiert, wenn du ein Team erstellst oder ihm beitrittst. `--relais https://…` nutzt deinen eigenen ntfy-Server, denselben für alle.
  - Nur deine Eingaben werden gesendet, nie die Telemetrie. Wer den Code hat, kann im Team lesen und schreiben.
- **Handel**: beste Routen für Frachtraum und Budget, wo verkaufen und wo kaufen. Preise der [UEX](https://uexcorp.space)-Community, beim Klick vollständig geladen und auf diesem PC berechnet.
- **Bergbau** (unter *Handel*): Gib die Signatur von deinem Radar ein und erhalte Erz und Anzahl der Felsen. Sieh, was es an deinem Ort abzubauen gibt, wo du roh oder raffiniert verkaufst und welche Raffinerie die beste Ausbeute hat. Raffinerie-Timer landen im Bedienpult. Signaturen und Vorkommen stammen aus den Spieldateien, extrahiert vom [Star Citizen Wiki](https://github.com/StarCitizenWiki/scunpacked-data); die Konsole liest deinen Scanner nie aus. Für jedes Erz werden die besten Orte nach deiner Position sortiert: zuerst dein System, dann die ergiebigen Orte in deiner Nähe. Entfernungen zu Asteroidengürteln sind ungefähr. Jede lange Liste hat ein Suchfeld, und die Abbauorte sind vom nächsten zum entferntesten sortiert.
- **Mein Frachtraum** (unter *Bergbau*, standardmäßig aus): Das Spiel sendet den Inhalt des Frachtraums nicht, daher kann die Konsole ihn vom Bildschirm lesen. Sie betrachtet nur das Cargo-Feld, nur in einem Turm der MOLE im Bergbaumodus und nur, wenn kein anderes Fenster das Spiel verdeckt. Das Bild bleibt nur zum Lesen im Speicher: Es wird weder gespeichert noch gesendet. Danach ordnet sie die Raffinerien nach Ertrag, Ausbeute oder Entfernung und zeigt, wo du verkaufst. Das ist eine Schätzung: Kosten, Dauer und Qualität sind nicht eingerechnet. Das Spiel muss 1440 Pixel hoch sein, eine neue Ladung erscheint nach etwa 40 Sekunden, und ein unsicherer Wert wird als „?“ angezeigt.
- **Herstellung**: Durchsuche über 1.700 Baupläne und sieh Materialien, Herstellungszeit und Missionen, die sie vergeben können, von der nächsten bis zur fernsten sortiert. Wähle, was du herstellen willst, und die Konsole addiert die Materialien; ein Klick auf ein Erz zeigt den Fundort. Neue Baupläne werden über das Spielprotokoll automatisch markiert; bereits vorhandene markierst du einmal selbst. Daten aus den Spieldateien, extrahiert vom [Star Citizen Wiki](https://github.com/StarCitizenWiki/scunpacked-data).
- **Bodenfahrzeuge**: Das Spiel sendet für sie teils weder Tempo, Treibstoff noch Zustand. Die Konsole erkennt das Fahrzeug dann am Sitz und passt die Tasten an.
- **OBS-Anzeige**: Geschwindigkeit, Höhe, Schilde, Hülle und Wasserstoff für Streams, ohne Handle, Guthaben oder Ort.
- **Einfacher Tablet-Zugang**: Ein QR-Code ersetzt Adresse und Code, und der Zugang kann beim nächsten Start erhalten bleiben (standardmäßig aus).
- **Flugbuch**: im Bedienpult, jeder Flug mit Strecke, Dauer und Landenote, als CSV exportierbar. A bis 1 m/s beim Aufsetzen, B bis 2,5, C bis 5, D darüber oder bei Rumpfschaden oder eingefahrenem Fahrwerk. Es bleibt in deinem Browser.
- **Reserven**: Zeit, bis der Wasserstoff leer ist, nach dem Verbrauch der letzten 90 Sekunden. Beim Sauerstoff sendet das Spiel nur den Wert im Blut, nicht den Vorrat des Anzugs.
- **Diskreter Modus**: unten auf der Seite, verbirgt Handle und Guthaben auf allen Bildschirmen, zum Streamen oder Teilen von Screenshots.
- **Smartphone oder Tablet**: *Smartphone oder Tablet* im Bedienpult öffnet einen WLAN-Zugang mit Einmalcode. Er ist standardmäßig aus und schließt sich mit der Konsole. Das Gerät sieht weder Passphrase noch Schlüssel und kann weder den Schleudersitz noch die Selbstzerstörung auslösen. Die Verbindung ist nicht verschlüsselt, nutze sie nur im eigenen Netz. Beim ersten Tippen wechselt die Seite ins Vollbild und hält den Bildschirm an.
- **Android-Tablet per USB**: Zugang öffnen, dann *Per USB verbinden* klicken. Nötig ist Googles adb-Werkzeug (Ordner `platform-tools` neben dem Programm).
- **Mini-Fenster**: das Bedienpult über dem Spiel, in Chrome oder Edge. Das Spiel im randlosen Fenstermodus starten.
- **Karte**: öffentliche Orte aus dem Star Citizen Wiki. Die Position ist der vom Spiel genannte Ort, keine genaue Koordinate.
- **Missionen**: seit Spielstart angenommene Aufträge und ein öffentlicher Katalog, standardmäßig auf deinen Standort begrenzt. Angenommen werden Aufträge weiterhin im mobiGlas.
- **Pilot**: Vitalwerte in Echtzeit und getragene Ausrüstung. Einzelseite für einen zweiten Bildschirm: http://127.0.0.1:8642/?bio
- **Bilder**: von Spielern im Spiel aufgenommen und unter freien Lizenzen im Star Citizen Wiki veröffentlicht, mit Nennung der Urheber. Eine Schaltfläche lädt sie herunter (240 MB).
- **Eigenes 3D-Modell**: eine GLB-, OBJ- oder STL-Datei für das geflogene Schiff laden. RSI bietet Modelle im [Fankit](https://robertsspaceindustries.com/en/fankit) an (Konto nötig, Bedingungen zu akzeptieren).

- **Sprache**: wird aus der `user.cfg` des Spiels gelesen, die nie verändert wird. Du kannst sie auch unten auf der Seite wählen. Namen von Missionen und Orten bleiben auf Englisch.

## Grenzen
- Das Spiel sendet nur den Gesamtzustand der Hülle und Warnungen, nie das beschädigte Teil. Für die echten Schäden *Hologramm des Spiels zeigen* klicken und das Hologramm im Spielfenster auswählen. Das Bild wird weder gespeichert noch gesendet.
- Das Spiel sendet keinen Ruf. Du kannst deinen Rang selbst eintragen.
- Ausrüstung und Aufträge werden aus `Game.log` gelesen, nur lesend und nur für deine Figur. Dieses Protokoll gehört nicht zur offiziellen API. `--sans-log` schaltet das ab.
- Ein Befehl wird nur bei einem Klick gesendet. Die SDK-Lizenz verbietet Automatisierung.
- Die API kann sich mit jedem Spiel-Update ändern.

## Daten und Privatsphäre
Deine Spieldaten bleiben auf diesem PC und auf den Geräten, die du selbst verbindest. Die Seite ist nur von diesem Computer aus erreichbar, solange du den Zugang für das Smartphone nicht öffnest. Passphrase und Schlüssel werden von Windows verschlüsselt in `secrets.dat` abgelegt (`%LOCALAPPDATA%\ConsoleDeBord` oder neben dem Programm). *Vergessen* löscht sie. Suchen im Tab *Datenbank* gehen an starcitizen-api.com. Die Downloads von Daten und Bildern kontaktieren GitHub und das Star Citizen Wiki, immer als Ganzes, und verraten daher nie, was du fliegst oder trägst. Was gespeichert und gesendet wird, steht in [PRIVACY.md](PRIVACY.md) (Englisch, Französisch).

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
- Bilder: Star Citizen Wiki, CC BY-SA, CC BY oder CC0, Urheber unter jedem Bild. Nur die README-Aufnahmen zeigen einige davon; die Dateien sind nicht in diesem Repository.

## Fragen, Fehler und Datenschutz
Klicke unten auf der Seite auf *Problem melden*, speichere den Bericht, öffne dann ein Ticket im Tab *Issues* und hänge ihn an. Tickets sind öffentlich: Lies den Bericht vorher durch. Füge dort nie deine Passphrase oder deinen Schlüssel ein. Bitte wende dich wegen dieses Werkzeugs nicht an RSI.
