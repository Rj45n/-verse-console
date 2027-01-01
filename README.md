# Verse Console (Console de bord)

**English** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md)

**Your ship's second screen.** Verse Console puts your Star Citizen cockpit on another monitor, a tablet or your phone: live shields, fuel and vital signs, a map that follows you, missions near you, and big buttons that act in the game.

**[Download for Windows](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe)** (one file, nothing to install, free)

![Cockpit with a hologram of the ship](captures/cockpit.png)

![Play styles in the control desk, here Mining](captures/modes.png)

| Control desk | Pilot |
|---|---|
| ![Control desk](captures/pupitre.png) | ![Pilot](captures/pilote.png) |
| **Map** | **Missions** |
| ![Map](captures/carte.png) | ![Missions](captures/missions.png) |
| **Crew** | **Trading** |
| ![Crew](captures/equipe.png) | ![Trading](captures/commerce.png) |
| **Phone or tablet** | **OBS overlay** |
| ![Phone or tablet](captures/tablette.png) | ![OBS overlay](captures/obs.png) |
| **Mining** | **Selling and refining** |
| ![Mining](captures/minage.png) | ![Selling and refining](captures/raffinage.png) |
| **Expert mode** | **Hauling** |
| ![Expert mode](captures/expert.png) | ![Hauling](captures/transport.png) |

![A mining turret of the MOLE in the control desk](captures/tourelle.png)

![Cargo hold and best refineries](captures/soute.png)

![Past sessions](captures/sessions.png)

![Blueprints](captures/plans.png)

![Alerts](captures/alertes.png)

![History](captures/historique.png)

![Shopping](captures/achats.png)

![Arrange the screen](captures/rangement.png)

<sub>Screenshots taken in demo mode, with sample data. Pictures from the Star Citizen Wiki, cropped by the interface: ship by [Weehamster](https://starcitizen.tools/File:Cutlass_Black_in_space_-_Above.jpg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), equipment by [LordMcKay](https://starcitizen.tools/File:OverlordSetGilded.png) (CC0), [Elto](https://starcitizen.tools/File:Survivalist_heavy_helmet_gold.png) and Weehamster ([1](https://starcitizen.tools/File:Beacon_US_Base_-_SCT_BG.jpg), [2](https://starcitizen.tools/File:CSP-68H_Backpack.png)) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The cockpit and pilot screenshots are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).</sub>

## Why you will like it
- **It follows what you do.** Landed, in quantum, in combat, mining or on foot: the figures and buttons change by themselves. Or choose your play style: combat, mining, hauling, salvage or exploration.
- **It warns you in time.** Missile, shields down, low oxygen, low fuel: on screen, and out loud if you want.
- **It takes your ship's colours.** Drake amber, Crusader cyan, Anvil green, with a hologram of the ship you are flying.
- **You can play it as a crew.** One code links your friends' consoles: meeting point, call for help, checklist, shared countdown and loot split.
- **It speaks your language.** English, French, German or Spanish, picked from your game settings.
- **It stays in your hands.** It uses the game's official local API, your telemetry stays at home, and nothing is sent to the game without your click.

Free and unofficial, for personal and non-commercial use. It reads `GameTelemetryService` (127.0.0.1:2942) and can query starcitizen-api.com.

## Install
Windows only.

1. Download `ConsoleDeBord.exe` from the [latest release](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe) and double-click it. The interface opens by itself; **Quit** stops it.
2. In the game, go to Options, then Comms, FOIP, VR & Head Tracking. Turn on Game Telemetry, and Game Telemetry Actions if you want the buttons to work. Paste the passphrase into the console.
3. Click *Download the data* (about 200 MB, once) to get the map, missions and ship sheets.

The executable is not signed, so Windows SmartScreen may show "Windows protected your PC". You can also run the source code or build the executable yourself.

Demo without the game: `ConsoleDeBord.exe --demo --port 8643`

## What's new
- **1.15.1**: If the game makes a new passphrase, the console picks it up by itself. Quantum, scan, mining and salvage modes: a second click leaves the mode, and the quantum button shows in every flight mode. New *Advanced HUD* button.
- **1.15.0**: The console settles into Windows. An icon near the clock to open, update or quit it. It can open when the game starts, reopen on your second screen, and answer keyboard shortcuts while you play. A four-step setup guide with ticks, and a *Browse* button for the game folder.
- **1.14.2**: You can now choose the game folder: click the connection button at the top left, then *Game folder*. A failing or disconnected drive no longer stops the console from starting.
- **1.14.1**: Oxygen is now called blood oxygen: the game does not send your suit's supply. A value the game does not send is shown as “–” on every screen, never as 0%. New *Report a problem* button: it prepares a report without personal details, which you check and send yourself.
- **1.14.0**: My cargo hold: in a MOLE turret, the console can read the Cargo panel on your screen (ores, quality, quantity), then compare refineries and estimate what the load is worth. Every play session is kept, with money, ships, ores and timeline, and older ones are rebuilt from the game logs. The Mining tool also shows which ores share the same rock, and a banner tells you when the game stops sending data.
- **1.13.3**: Mining turrets, such as the ones on the MOLE, have their own buttons in the Control desk: laser, modules, scanning and radar ping. The Mining tool opens there by itself.
- **1.13.1**: Long lists now have a search box, and mining spots are sorted from nearest to farthest. The mining screens start from where you are, or from your last known place when the game is at its menu.
- **1.13.0**: In Crafting and Mining, each ore now shows where to find it: the best spots, closest to your character first. Play styles in the Control desk: choose combat, mining, hauling, salvage or exploration, in a ship or on foot. The buttons, figures and tools change to match.
- **1.12.0**: The console can now update itself. If you say yes, it looks for a new version when it starts, checks the file, installs it and restarts. You no longer need to click Quit first: a newer version closes the older one and takes its place.
- **1.11.0**: New expert mode in the Control desk: every ship system, the shields face by face and the weapons on one panel, with large on/off buttons for the ship, thrusters, weapons and shields.
- **1.10.0**: New Crafting screen. Search for a blueprint and see the missions that can give it, from nearest to farthest, with the place, the distance and the jumps. Mission titles follow the language of your game.
- **1.9.4**: Pictures for 10 more models: Constellation Taurus, Vanguard Harbinger and Sentinel, Idris-M, M50, Lynx, MTC, Cyclone MT, Storm and Storm AA. Use the button at the bottom of the page to download them.
- **1.9.3**: Ground vehicles: the Cockpit opens by itself and shows your vehicle, even when the game only sends its name. No picture of your ship? Add your own photo, the tablet shows it too.
- **1.9.2**: Turrets, after trying them in game: sight settings are greyed out in navigation mode, where the game ignores them. The Control desk opens by itself when you enter a turret. "Single pip" button renamed. An open page reloads itself after an update.
- **1.9.1**: Turrets: the Control desk recognises your turret and shows shields, hull, weapons ready and sight settings. The false low hydrogen alert in a turret is gone.
- **1.9.0**: Movable and hideable panels, optional notice of new versions, and help turning on Game Telemetry.
- **1.8.0**: Shopping: where to buy ships, weapons, armour, components and other items, where to rent ships, and what you can afford.
- **1.7.0**: History of your deaths, with the minute before each one, and of your ships: time on board, time in flight, jumps and losses.
- **1.6.0**: Adjustable alerts: voice, sound, both, screen only or nothing for each one, with your own levels, a try button and repeating for serious alerts. Finished timers now make a sound even with the voice off.
- **1.5.0**: Crafting blueprints: materials, crafting time and missions that can give each one, with a shopping list. New blueprints are ticked as soon as the game announces them. The console now says so when the game stays connected but stops sending data.
- **1.4.0**: Mining: identify a deposit from its radar signature, ores by location, raw and refined prices, best refinery and refining timers. Ground vehicles recognised by their seat. Night vision hint, and gun mode hidden in navigation, where it has no effect.
- **1.3.1**: The page no longer freezes when the connection drops: it says so and reconnects by itself. Pilot's seat recognised as soon as you sit down.
- **1.3.0**: Crew screen; trading routes and prices; OBS overlay; QR code, optional kept access and connection hints for the tablet.
- **1.2.0**: Technical log, flight log, your own buttons, reserves, discreet mode; full screen and screen kept on for tablets; Coupled and Navigation mode buttons corrected.
- **1.1.0 to 1.1.2**: Interface in English, French, German and Spanish, following the game language; cockpit labels no longer cut off.
- **1.0.0**: First version.

All downloads are on the [releases page](https://github.com/Rj45n/-verse-console/releases).

## Features
- **Cockpit**: ship status, fuel, alerts and a hologram of the ship you are flying. Options with a solid border can be clicked and send one game command per click. Dotted ones are indicators only. Cutting power, engines or IFCS asks for a second click.
- **Windows and shortcuts**: at the bottom of the page. All off by default, except reopening the window in the same place. Shortcuts change screen, show the console or call your team for help; they never press a key in the game. The call for help alerts your team without giving your position; you then type where you are.
- **Control desk**: figures and large buttons that follow the situation (landed, flight, quantum, combat, mining, salvage, scanning, turret, on foot), a pre-flight check, session earnings and timers.
- **Play styles**: at the top of the control desk, choose what you came to do. It applies in a ship and on foot, and each device keeps its own choice. *Combat*: shields face by face, weapons, and on foot the weapons and med pens you carry. *Mining*: radar signature, where to find the ore and what can be mined here. *Hauling*: current contracts, profitable routes and loading area. *Salvage*: where to sell at the best price. *Exploration*: fuel, scanning and the closest stations. *Automatic* follows the ship on its own.
- **Expert mode**: in the Control desk, one panel for the ship's power. See which systems are on or in alert, the shields face by face and the weapons, and switch the ship, thrusters, weapons and shields on or off. The game does not yet share how power is split between modules.
- **Alerts**: missile, hull, shields, fuel, oxygen, armistice, arrival. Spoken aloud if you turn the voice on. They never send a command. Choose for each one: voice, sound, screen only or nothing, and set the level for ten of them. Serious alerts can repeat.
- **History**: every death with its place, likely cause and the last minute as curves (hull, shields, health, oxygen, speed), and for each ship the time on board, time in flight, jumps and losses. Older deaths and losses are read from the game log. The game does not give the cause of a death, so the console works it out. Everything stays on your PC, without other players' names.
- **Past sessions**: in the Control desk, each play session with its result, time in flight, ships, ores, contracts, deaths and timeline, exportable as CSV. A session ends after half an hour without playing. Sessions played without the console are rebuilt from the logs the game keeps, without money earned, ores or time on board. Everything stays on your PC (`donnees/sessions.db`), without your balance or other players' names.
- **Shopping**: where to buy about 3,000 items (ships, weapons, armour, components, mining gear, clothing) and where to rent ships, cheapest place first. Filter by department, by system or by what you can afford. Prices are recorded by players on UEX and show their age. The whole list is downloaded when you click: your searches and your balance never leave your PC.
- **Your layout**: move the Cockpit and Control desk panels by dragging or with arrows, change their column or hide them. Each device keeps its own layout.
- **New versions**: if you say yes, the console asks GitHub for the latest version number when it starts (once an hour at most), installs it and restarts. It never does so in the middle of a session: a button appears instead. The file must come from this page, match the SHA-256 fingerprint given by GitHub and start correctly in a trial run, otherwise nothing is replaced. You can also choose to be told only, or nothing at all.
- **Easier setup**: with the game closed, one click turns on Game Telemetry in the game settings, after keeping a copy of the old file next to the console data. Another click uses the game's passphrase without copying it by hand. That copy contains the passphrase: do not share it.
- **Call for help**: on the Control desk, copies a message with your location, health and ship condition. You paste it yourself, in Discord for example: the console sends nothing.
- **Your own buttons**: *Edit the buttons* reorders, removes or adds any game command, for each situation. The setting stays on the device.
- **Game timeline**: alerts, arrivals and landings, in order.
- **Report a problem**: at the bottom of the page, prepares a text file with the version, the figures the game sends next to the ones on screen, the last ten minutes of vital signs and the technical log. You read it and send it yourself: nothing leaves on its own. No handle, balance, location or passphrase. The log stays on this PC (`journal.log`, 600 KB at most).
- **Crew**: one code links your friends' consoles. Meeting point and call for help ("Rescue" opens the map on the place), operation sheet with roles and a checklist, synchronised departure, loot sharing.
  - Messages are encrypted (AES-256) with the crew code and travel through the public relay [ntfy.sh](https://ntfy.sh), which sees your IP address but not the content, and keeps them for 12 hours. It is contacted only if you create or join a crew. `--relais https://…` uses your own ntfy server, the same for everyone.
  - Only what you type is sent, never the telemetry. Anyone with the code can read and write in the crew.
- **Trading**: best routes for your cargo hold and budget, where to sell and where to buy. Prices recorded by the [UEX](https://uexcorp.space) community, downloaded as a whole when you click, then worked out on this PC.
- **Mining** (in *Trading*): type the signature shown on your radar to get the ore and the number of rocks, see what can be mined where you are, where to sell raw or refined, and which refinery gives the best yield. Refining timers go to the control desk. Signatures and deposits come from the game files extracted by the [Star Citizen Wiki](https://github.com/StarCitizenWiki/scunpacked-data); the console never reads your scanner. For each ore, the best spots are listed from your position: your system first, then the rich spots closest to you. Distances to asteroid belts are approximate. Every long list has a search box, and mining spots go from nearest to farthest.
- **My cargo hold** (in *Mining*, off by default): the game does not send what is in the hold, so the console can read it on the screen. It looks only at the Cargo panel, only in a MOLE turret in mining mode, and only when no other window covers the game. The picture stays in memory while it is read: it is neither saved nor sent. It then ranks refineries by income, yield or distance and says where to sell. This is an estimate: refining fees, time and quality are not counted. The game must be 1440 pixels high, a new load takes about 40 seconds to appear, and a value that is not certain is shown as “?”.
- **Crafting**: search over 1,700 crafting blueprints, see the materials, the crafting time and the missions that can give them, sorted from nearest to farthest from where you are. Pick what you want to craft and the console adds up the materials; click an ore to see where to find it. New blueprints are ticked automatically from the game log; tick the ones you already had once. Data extracted from the game files by the [Star Citizen Wiki](https://github.com/StarCitizenWiki/scunpacked-data).
- **Ground vehicles**: the game may send no speed, fuel or condition for them. The console then recognises the vehicle by its seat and adapts the buttons.
- **OBS overlay**: speed, height, shields, hull and hydrogen for your streams, without handle, balance or location.
- **Easier tablet access**: a QR code replaces the address and the code, and the access can be kept for the next start (off by default).
- **Flight log**: on the Control desk, every flight with its route, duration and landing grade, exportable as CSV. A up to 1 m/s at touchdown, B up to 2.5, C up to 5, D beyond that, or if the hull is damaged or the gear is up. It stays in your browser.
- **Reserves**: time left before you run out of hydrogen, at the pace of the last 90 seconds. For oxygen, the game only sends the blood level, not the suit's supply.
- **Discreet mode**: at the bottom of the page, hides your handle and balance on every screen, for streaming or sharing a screenshot.
- **Phone or tablet**: *Phone or tablet* in the control desk opens Wi-Fi access protected by a single-use code. It is off by default and closes when the console stops. The device never sees the passphrase or the key, and cannot eject or self-destruct. Traffic is not encrypted, so use it on your own network only. On the first tap, the page goes full screen and keeps the screen on.
- **Android tablet over USB**: open the access, then click *Connect over USB*. This needs Google's adb tool (`platform-tools` folder next to the program).
- **Mini window**: the control desk on top of the game, in Chrome or Edge. Run the game in borderless windowed mode.
- **Map**: public locations from the Star Citizen Wiki. Your position is the place named by the game, not exact coordinates.
- **Missions**: contracts accepted since the game started, plus a public catalogue limited by default to missions offered where you are. Accepting a contract is still done in the mobiGlas.
- **Pilot**: live vital signs and worn equipment. Standalone page for a second screen: http://127.0.0.1:8642/?bio
- **Pictures**: taken in game by players and published under free licences on the Star Citizen Wiki, with the author credited. A button downloads them (240 MB).
- **Your own 3D model**: load a GLB, OBJ or STL file for the ship you are flying. RSI offers models in its [Fankit](https://robertsspaceindustries.com/en/fankit) (account required, terms to accept).

- **Language**: read from the game's `user.cfg`, never modified. You can also choose it at the bottom of the page. Mission and place names stay in English.

## Limitations
- The game only sends the overall hull state and alerts, never which part is damaged. To see the real damage, click *Show the game hologram* and select the hologram in the game window. The picture is neither saved nor sent.
- The game does not send reputations. You can note your rank yourself.
- Equipment and contracts are read from `Game.log`, read-only and for your character only. This log is not part of the official API. `--sans-log` turns this off.
- A command is only sent when you click. The SDK licence forbids automation.
- The API can change with any game update.

## Data and privacy
Your game data stays on this PC, and on the devices you connect yourself. The page is only reachable from this computer unless you open the phone access. The passphrase and the key are encrypted by Windows in `secrets.dat` (`%LOCALAPPDATA%\ConsoleDeBord`, or next to the program). *Forget* erases them. Searches in the *Database* tab go to starcitizen-api.com. The data and picture downloads contact GitHub and the Star Citizen Wiki, always as a whole, so they never reveal what you fly or wear. The full list of what is kept and sent is in [PRIVACY.md](PRIVACY.md).

## From source
Windows, Python 3.12.

```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python serveur.py
.venv\Scripts\python test_serveur.py
```

To build the executable: `pip install pyinstaller`, then `python construire.py`. The result is in `dist/`.

## Credits and legal
The project's own code is under the MIT licence (`LICENSE`). This does not cover the RSI files below, which keep their own licence.

Free, unofficial and independent fan project. It is neither endorsed nor supported by Roberts Space Industries or Cloud Imperium Games. Star Citizen is a trademark of Cloud Imperium.

- `proto/` and `gen/`: schemas from RSI's Star Citizen SDK, under the licence in `proto/LICENSE`. `gen/` is code generated from `proto/`, with no other change.
- Map, missions, ship and equipment sheets: from StarCitizenWiki/scunpacked-data and api.star-citizen.wiki. The source states no licence, so these files are not in this repository or in the executable. The console downloads them when you ask (`donnees.py`).
- Pictures: Star Citizen Wiki, CC BY-SA, CC BY or CC0, author shown under each picture. Only the README screenshots show some of them; the files are not in this repository.

## Questions, bugs and privacy
Click *Report a problem* at the bottom of the page, save the report, then open a ticket in the *Issues* tab and attach it. Tickets are public: read the report first. Never paste your passphrase or key there. Please do not contact RSI about this tool.
