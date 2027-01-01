/* français|English|Deutsch|Español. {0}, {1} : parties variables */
const TEXTES = `
Console de bord|Verse Console|Verse Console|Verse Console
En attente du jeu|Waiting for the game|Warten auf das Spiel|Esperando al juego
Écrans|Screens|Bildschirme|Pantallas
Cockpit|Cockpit|Cockpit|Cabina
Pilote|Pilot|Pilot|Piloto
Pupitre|Control desk|Bedienpult|Mandos
Carte|Map|Karte|Mapa
Missions|Missions|Missionen|Misiones
Commandes|Commands|Befehle|Órdenes
Données brutes|Raw data|Rohdaten|Datos en bruto
Base de données|Database|Datenbank|Base de datos
Quitter|Quit|Beenden|Salir
Connecter le jeu|Connect the game|Spiel verbinden|Conectar el juego
Télécharger les données|Download the data|Daten herunterladen|Descargar los datos
Voyants du vaisseau|Ship indicators|Schiffsanzeigen|Indicadores de la nave
Cap, boucliers et état du vaisseau|Heading, shields and ship status|Kurs, Schilde und Schiffsstatus|Rumbo, escudos y estado de la nave
Hologramme du vaisseau piloté. Glissez pour le tourner, double-cliquez pour le recentrer.|Hologram of the ship you are flying. Drag to rotate, double-click to recentre.|Hologramm des geflogenen Schiffs. Ziehen zum Drehen, Doppelklick zum Zentrieren.|Holograma de la nave que pilotas. Arrastra para girarlo, doble clic para centrarlo.
Hologramme affiché par le jeu, en direct|Live hologram shown by the game|Live-Hologramm aus dem Spiel|Holograma del juego en directo
Angle de vue|View angle|Blickwinkel|Ángulo de vista
Voir l'hologramme du jeu|Show the game hologram|Hologramm des Spiels zeigen|Ver el holograma del juego
Changer la zone|Change the area|Bereich ändern|Cambiar la zona
Charger un modèle 3D|Load a 3D model|3D-Modell laden|Cargar un modelo 3D
Changer de modèle|Change model|Modell wechseln|Cambiar de modelo
Retourner|Flip|Umdrehen|Girar
Retirer|Remove|Entfernen|Quitar
Commandes épinglées|Pinned commands|Angeheftete Befehle|Órdenes fijadas
Biomoniteur|Biomonitor|Biomonitor|Biomonitor
bpm|bpm|bpm|ppm
Tracé illustratif, au rythme réel de votre cœur|Illustrative trace, at your real heart rate|Illustrative Kurve im echten Puls|Trazo ilustrativo, al ritmo real de tu corazón
Santé|Health|Gesundheit|Salud
Corps|Body|Körper|Cuerpo
Dehors|Outside|Außen|Exterior
Gravité|Gravity|Gravitation|Gravedad
Air|Air|Luft|Aire
Radiation|Radiation|Strahlung|Radiación
Hydratation|Hydration|Flüssigkeit|Hidratación
Satiété|Food|Sättigung|Saciedad
Équipement|Equipment|Ausrüstung|Equipo
Silhouette de votre personnage avec les pièces portées. Glissez pour la tourner.|Outline of your character with the pieces worn. Drag to rotate.|Umriss deiner Figur mit der getragenen Ausrüstung. Ziehen zum Drehen.|Silueta de tu personaje con las piezas puestas. Arrastra para girarla.
Mettre ma capture d'écran|Use my screenshot|Eigenen Screenshot verwenden|Usar mi captura
Changer ma capture|Change my screenshot|Screenshot ändern|Cambiar mi captura
Image illisible, choisir une autre|Unreadable image, choose another|Bild nicht lesbar, anderes wählen|Imagen ilegible, elige otra
L'équipement vient du journal du jeu, qui ne signale pas les retraits : une pièce ôtée reste affichée jusqu'à son remplacement.|Equipment comes from the game log, which does not report removals: a removed piece stays listed until it is replaced.|Die Ausrüstung stammt aus dem Spielprotokoll, das kein Ablegen meldet: Ein abgelegtes Teil bleibt sichtbar, bis es ersetzt wird.|El equipo viene del registro del juego, que no indica cuándo te quitas algo: la pieza sigue visible hasta que la sustituyes.
Ouvrir ce panneau seul|Open this panel on its own|Nur diese Ansicht öffnen|Abrir solo este panel
Ouvrir la mini-fenêtre|Open the mini window|Mini-Fenster öffnen|Abrir la miniventana
Fermer la mini-fenêtre|Close the mini window|Mini-Fenster schließen|Cerrar la miniventana
Plein écran|Full screen|Vollbild|Pantalla completa
Téléphone ou tablette|Phone or tablet|Smartphone oder Tablet|Teléfono o tableta
Téléphone ou tablette ({0})|Phone or tablet ({0})|Smartphone oder Tablet ({0})|Teléfono o tableta ({0})
Activer la voix|Turn the voice on|Stimme einschalten|Activar la voz
Couper la voix|Turn the voice off|Stimme ausschalten|Desactivar la voz
Cliquez pour réveiller la voix|Click to wake the voice|Klicken, um die Stimme zu wecken|Haz clic para reactivar la voz
Avant le décollage|Before take-off|Vor dem Start|Antes de despegar
Session|Session|Sitzung|Sesión
Nouvelle session|New session|Neue Sitzung|Nueva sesión
Minuteries|Timers|Timer|Temporizadores
Minuterie|Timer|Timer|Temporizador
Raffinage|Refining|Raffinerie|Refinado
Nom de la minuterie|Timer name|Name des Timers|Nombre del temporizador
Durée en minutes|Duration in minutes|Dauer in Minuten|Duración en minutos
Lancer|Start|Starten|Iniciar
Système stellaire|Star system|Sternensystem|Sistema estelar
Chercher un lieu, par exemple Lorville|Search for a place, for example Lorville|Ort suchen, zum Beispiel Lorville|Buscar un lugar, por ejemplo Lorville
Chercher un lieu|Search for a place|Ort suchen|Buscar un lugar
Me suivre|Follow me|Mir folgen|Seguirme
Système entier|Whole system|Ganzes System|Todo el sistema
Zoomer|Zoom in|Vergrößern|Acercar
Dézoomer|Zoom out|Verkleinern|Alejar
Carte du système. Flèches pour se déplacer, plus et moins pour zoomer.|System map. Arrow keys to move, plus and minus to zoom.|Systemkarte. Pfeiltasten zum Bewegen, Plus und Minus zum Zoomen.|Mapa del sistema. Flechas para moverte, más y menos para el zoom.
Mes contrats|My contracts|Meine Aufträge|Mis contratos
Ouvrir le mobiGlas|Open the mobiGlas|mobiGlas öffnen|Abrir el mobiGlas
Le jeu ne permet d'accepter ou de suivre un contrat que dans le mobiGlas.|The game only lets you accept or track a contract in the mobiGlas.|Aufträge lassen sich im Spiel nur im mobiGlas annehmen oder verfolgen.|El juego solo permite aceptar o seguir un contrato en el mobiGlas.
Catalogue|Catalogue|Katalog|Catálogo
Chercher une mission|Search for a mission|Mission suchen|Buscar una misión
Donneur|Contractor|Auftraggeber|Contratante
Type|Type|Typ|Tipo
Où|Where|Wo|Dónde
À faire seulement|To do only|Nur Merkliste|Solo pendientes
À mon rang|At my rank|Mit meinem Rang|Con mi rango
Réputations|Reputations|Ruf|Reputaciones
Le jeu ne transmet pas vos réputations. Notez votre rang ici pour filtrer le catalogue.|The game does not send your reputations. Note your rank here to filter the catalogue.|Das Spiel sendet deinen Ruf nicht. Trage deinen Rang hier ein, um den Katalog zu filtern.|El juego no envía tus reputaciones. Anota aquí tu rango para filtrar el catálogo.
Chercher une commande|Search for a command|Befehl suchen|Buscar una orden
Durée du maintien|Hold duration|Haltedauer|Duración de la pulsación
Recharger la liste|Reload the list|Liste neu laden|Recargar la lista
Journal|Log|Protokoll|Registro
Filtrer les champs, par exemple fuel|Filter the fields, for example fuel|Felder filtern, zum Beispiel fuel|Filtrar los campos, por ejemplo fuel
Filtrer les champs|Filter the fields|Felder filtern|Filtrar los campos
Figer|Freeze|Anhalten|Congelar
Reprendre|Resume|Fortsetzen|Reanudar
Copier en JSON|Copy as JSON|Als JSON kopieren|Copiar como JSON
Copié|Copied|Kopiert|Copiado
Copie refusée|Copy refused|Kopieren verweigert|Copia rechazada
Données publiques de starcitizen-api.com, un service de fans non affilié à Cloud Imperium. Votre télémétrie ne lui est jamais envoyée.|Public data from starcitizen-api.com, a fan service not affiliated with Cloud Imperium. Your telemetry is never sent to it.|Öffentliche Daten von starcitizen-api.com, einem Fandienst ohne Verbindung zu Cloud Imperium. Deine Telemetrie wird nie dorthin gesendet.|Datos públicos de starcitizen-api.com, un servicio de fans no afiliado a Cloud Imperium. Tu telemetría nunca se le envía.
Rechercher|Search|Suchen|Buscar
Données fraîches|Fresh data|Aktuelle Daten|Datos recientes
Interroger|Query|Abfragen|Consultar
Clé d'accès|Access key|Zugangsschlüssel|Clave de acceso
Télécharger les photos|Download the pictures|Bilder herunterladen|Descargar las fotos
Outil non officiel et indépendant, à usage personnel. Star Citizen est une marque de Cloud Imperium.|Unofficial and independent tool, for personal use. Star Citizen is a trademark of Cloud Imperium.|Inoffizielles und unabhängiges Werkzeug für den persönlichen Gebrauch. Star Citizen ist eine Marke von Cloud Imperium.|Herramienta no oficial e independiente, de uso personal. Star Citizen es una marca de Cloud Imperium.
Langue|Language|Sprache|Idioma
Comme le jeu|Same as the game|Wie im Spiel|Igual que el juego
Connecter Star Citizen|Connect Star Citizen|Star Citizen verbinden|Conectar Star Citizen
Dans le jeu, ouvrez Options, puis Comms, FOIP, VR & Head Tracking, tout en bas de la liste.|In the game, open Options, then Comms, FOIP, VR & Head Tracking, at the very bottom of the list.|Öffne im Spiel Options, dann Comms, FOIP, VR & Head Tracking, ganz unten in der Liste.|En el juego, abre Options y luego Comms, FOIP, VR & Head Tracking, al final de la lista.
Mettez Game Telemetry sur Oui. Pour piloter depuis cette page, activez aussi Game Telemetry Actions.|Set Game Telemetry to Yes. To control the game from this page, turn on Game Telemetry Actions too.|Schalte Game Telemetry ein. Um von dieser Seite aus zu steuern, schalte auch Game Telemetry Actions ein.|Activa Game Telemetry. Para controlar el juego desde esta página, activa también Game Telemetry Actions.
Cliquez sur Game Telemetry Passphrase pour la copier, puis collez-la ici.|Click Game Telemetry Passphrase to copy it, then paste it here.|Klicke auf Game Telemetry Passphrase, um sie zu kopieren, und füge sie hier ein.|Haz clic en Game Telemetry Passphrase para copiarla y pégala aquí.
Phrase secrète|Passphrase|Passphrase|Frase secreta
S'en souvenir sur ce PC (chiffrée par Windows)|Remember it on this PC (encrypted by Windows)|Auf diesem PC merken (von Windows verschlüsselt)|Recordarla en este PC (cifrada por Windows)
Oublier|Forget|Vergessen|Olvidar
Déconnecter|Disconnect|Trennen|Desconectar
Fermer|Close|Schließen|Cerrar
Connecter|Connect|Verbinden|Conectar
Clé starcitizen-api.com|starcitizen-api.com key|Schlüssel für starcitizen-api.com|Clave de starcitizen-api.com
Connectez-vous sur|Sign in at|Melde dich an auf|Inicia sesión en
, créez une clé dans votre profil, puis collez-la ici.|, create a key in your profile, then paste it here.|, erstelle einen Schlüssel in deinem Profil und füge ihn hier ein.|, crea una clave en tu perfil y pégala aquí.
Enregistrer|Save|Speichern|Guardar
Affichez le Pupitre sur un appareil relié à votre Wi-Fi, avec ses boutons. L'accès reste ouvert jusqu'à ce que vous le fermiez ou arrêtiez la console.|Show the control desk, with its buttons, on a device connected to your Wi-Fi. Access stays open until you close it or stop the console.|Zeige das Bedienpult mit seinen Tasten auf einem Gerät in deinem WLAN. Der Zugang bleibt offen, bis du ihn schließt oder die Konsole beendest.|Muestra los mandos, con sus botones, en un dispositivo conectado a tu Wi-Fi. El acceso sigue abierto hasta que lo cierres o pares la consola.
Si Windows demande une autorisation pour ce programme, acceptez-la pour les réseaux privés seulement. N'ouvrez pas cet accès sur un Wi-Fi public ou partagé : les échanges n'y sont pas chiffrés.|If Windows asks for permission for this program, accept it for private networks only. Do not open this access on a public or shared Wi-Fi: traffic is not encrypted.|Wenn Windows eine Freigabe für dieses Programm verlangt, erlaube sie nur für private Netzwerke. Öffne den Zugang nicht in einem öffentlichen oder geteilten WLAN: Die Verbindung ist nicht verschlüsselt.|Si Windows pide permiso para este programa, acéptalo solo para redes privadas. No abras este acceso en una Wi-Fi pública o compartida: la conexión no está cifrada.
1. Sur l'appareil, ouvrez cette adresse :|1. On the device, open this address:|1. Öffne auf dem Gerät diese Adresse:|1. En el dispositivo, abre esta dirección:
2. Entrez ce code :|2. Enter this code:|2. Gib diesen Code ein:|2. Introduce este código:
Tablette Android branchée en USB|Android tablet connected over USB|Android-Tablet per USB|Tableta Android por USB
Sur la tablette, activez le débogage USB dans les options pour les développeurs, puis branchez-la.|On the tablet, turn on USB debugging in the developer options, then plug it in.|Aktiviere auf dem Tablet das USB-Debugging in den Entwickleroptionen und schließe es an.|En la tableta, activa la depuración USB en las opciones de desarrollador y conéctala.
Cliquez ici, puis acceptez la demande qui s'affiche sur la tablette.|Click here, then accept the request shown on the tablet.|Klicke hier und bestätige die Anfrage auf dem Tablet.|Haz clic aquí y acepta la solicitud que aparece en la tableta.
Relier en USB|Connect over USB|Per USB verbinden|Conectar por USB
Sur la tablette, ouvrez|On the tablet, open|Öffne auf dem Tablet|En la tableta, abre
et entrez le code.|and enter the code.|und gib den Code ein.|e introduce el código.
Couper l'accès|Close the access|Zugang schließen|Cerrar el acceso
Ouvrir l'accès|Open the access|Zugang öffnen|Abrir el acceso
Où est l'hologramme ?|Where is the hologram?|Wo ist das Hologramm?|¿Dónde está el holograma?
Tracez un rectangle autour de l'hologramme du vaisseau. L'image reste sur ce PC.|Draw a rectangle around the ship hologram. The picture stays on this PC.|Ziehe ein Rechteck um das Schiffshologramm. Das Bild bleibt auf diesem PC.|Dibuja un rectángulo alrededor del holograma de la nave. La imagen se queda en este PC.
Annuler|Cancel|Abbrechen|Cancelar
Utiliser cette zone|Use this area|Diesen Bereich verwenden|Usar esta zona
Entrez le code affiché sur votre PC|Enter the code shown on your PC|Gib den Code ein, der auf deinem PC steht|Introduce el código que aparece en tu PC
Ouvrir le Pupitre|Open the control desk|Bedienpult öffnen|Abrir los mandos
Le code se trouve dans le Pupitre du PC, bouton Téléphone ou tablette.|The code is in the control desk on the PC, under Phone or tablet.|Der Code steht im Bedienpult des PCs unter Smartphone oder Tablet.|El código está en los mandos del PC, en Teléfono o tableta.
Code refusé ou expiré. Vérifiez-le, ou demandez un nouveau code sur le PC.|Code refused or expired. Check it, or ask for a new code on the PC.|Code abgelehnt oder abgelaufen. Prüfe ihn oder fordere am PC einen neuen an.|Código rechazado o caducado. Compruébalo o pide uno nuevo en el PC.
Le PC ne répond pas. Vérifiez que la console est ouverte.|The PC is not responding. Check that the console is open.|Der PC antwortet nicht. Prüfe, ob die Konsole geöffnet ist.|El PC no responde. Comprueba que la consola está abierta.
Navigation|Navigation|Navigation|Navegación
Furtif|Stealth|Tarnung|Sigilo
Rentré|Retracted|Eingefahren|Recogido
Sortie en cours|Extending|Fährt aus|Desplegando
Sorti|Extended|Ausgefahren|Desplegado
Rentrée en cours|Retracting|Fährt ein|Recogiendo
Éteint|Off|Aus|Apagado
Prêt|Ready|Bereit|Listo
Prête|Ready|Bereit|Lista
Alignement|Aligning|Ausrichtung|Alineando
En voyage|Travelling|Unterwegs|En viaje
Refroidissement|Cooling|Kühlung|Refrigeración
À pied|On foot|Zu Fuß|A pie
En EVA|In EVA|Im EVA|En EVA
Assis|Seated|Sitzend|Sentado
Artilleur|Gunner|Schütze|Artillero
Équipage|Crew|Crew|Tripulación
Inactif|Inactive|Inaktiv|Inactivo
Actif|Active|Aktiv|Activo
Vol|Flight|Flug|Vuelo
Combat|Combat|Kampf|Combate
Tourelle|Turret|Geschützturm|Torreta
Missiles|Missiles|Raketen|Misiles
Scan|Scanning|Scan|Escaneo
Minage|Mining|Bergbau|Minería
Quantum|Quantum|Quantum|Quantum
Ravitaillement|Refuelling|Betankung|Repostaje
Récupération|Salvage|Bergung|Salvamento
Menu principal|Main menu|Hauptmenü|Menú principal
Chargement|Loading|Laden|Cargando
En jeu|In game|Im Spiel|En juego
Apparition|Spawned|Erschienen|Aparición
Mort|Death|Tod|Muerte
Installation à un siège|Took a seat|Platz genommen|Asiento ocupado
Siège quitté|Left the seat|Sitz verlassen|Asiento abandonado
Réapparition|Respawned|Wiederbelebt|Reaparición
Neutralisé|Downed|Kampfunfähig|Abatido
Couplé|Coupled|Gekoppelt|Acoplado
Comp. gravité|Gravity comp.|Gravitationsausgl.|Comp. gravedad
Comp. vent|Wind comp.|Windausgleich|Comp. viento
Croisière|Cruise|Reiseflug|Crucero
Limiteur|Limiter|Begrenzer|Limitador
Proximité|Proximity|Annäherung|Proximidad
Prox. atterrissage|Landing prox.|Landeannäherung|Prox. aterrizaje
Stabilité|Stability|Stabilität|Estabilidad
Maintien assiette|Attitude hold|Lage halten|Mantener actitud
Réacteurs|Power plants|Reaktoren|Reactores
Moteurs|Engines|Triebwerke|Motores
Armes|Weapons|Waffen|Armas
Boucliers|Shields|Schilde|Escudos
Émetteurs|Emitters|Emitter|Emisores
Survie|Life support|Lebenserhaltung|Soporte vital
Capteurs|Sensors|Sensoren|Sensores
Cardans bloqués|Gimbals locked|Gimbals gesperrt|Cardanes fijos
Tir alterné|Staggered fire|Versetztes Feuer|Fuego alterno
Lignes de visée|Aim lines|Ziellinien|Líneas de puntería
Loupe|Magnifier|Lupe|Lupa
Pips décalés|Lag pips|Lag-Pips|Pips de retardo
Pip unique|Single pip|Einzelner Pip|Pip único
Pips estompés|Fading pips|Verblassende Pips|Pips atenuados
Convergence par défaut|Default convergence|Standardkonvergenz|Convergencia predeterminada
Alimentation|Power|Energie|Alimentación
Propulseurs|Thrusters|Schubdüsen|Propulsores
Moteur quantum|Quantum drive|Quantumantrieb|Motor quantum
Radar|Radar|Radar|Radar
Couper « {0} » ? Cliquez à nouveau pour confirmer.|Turn off "{0}"? Click again to confirm.|„{0}“ abschalten? Zum Bestätigen erneut klicken.|¿Apagar «{0}»? Haz clic otra vez para confirmar.
{0} : cliquer pour changer|{0}: click to change|{0}: zum Ändern klicken|{0}: haz clic para cambiar
{0} : commande envoyée|{0}: command sent|{0}: Befehl gesendet|{0}: orden enviada
{0} : le jeu n'a rien changé. Réessayez, ou vérifiez le mode du vaisseau.|{0}: the game changed nothing. Try again, or check the ship mode.|{0}: Das Spiel hat nichts geändert. Versuche es erneut oder prüfe den Schiffsmodus.|{0}: el juego no ha cambiado nada. Inténtalo de nuevo o revisa el modo de la nave.
Indisponible|Unavailable|Nicht verfügbar|No disponible
cliquer pour changer|click to change|zum Ändern klicken|haz clic para cambiar
non modifiable d'ici|cannot be changed here|hier nicht änderbar|no se puede cambiar aquí
Hors véhicule|Outside a vehicle|Ohne Fahrzeug|Fuera de vehículo
Connecté|Connected|Verbunden|Conectado
Cardan|Gimbal|Gimbal|Cardán
Groupe|Group|Gruppe|Grupo
Fixe|Fixed|Fest|Fijo
Libre|Free|Frei|Libre
Alterné|Staggered|Versetzt|Alterno
Combiné|Combined|Kombiniert|Combinado
Leurres {0}|Decoys {0}|Köder {0}|Señuelos {0}
Paillettes {0}|Noise {0}|Düppel {0}|Ruido {0}
Leurres|Decoys|Köder|Señuelos
Paillettes|Noise|Düppel|Ruido
Coque {0} Cap {1}|Hull {0}  Heading {1}|Hülle {0}  Kurs {1}|Casco {0}  Rumbo {1}
Coque {0}|Hull {0}|Hülle {0}|Casco {0}
Cap {0}°|Heading {0}°|Kurs {0}°|Rumbo {0}°
Oxygène|Oxygen|Sauerstoff|Oxígeno
Oxygène du sang|Blood oxygen|Blutsauerstoff|Oxígeno en sangre
O₂ sang|Blood O₂|Blut-O₂|O₂ sangre
Le jeu n’envoie que l’oxygène du sang, pas la réserve de la combinaison.|The game only sends blood oxygen, not your suit’s supply.|Das Spiel sendet nur den Blutsauerstoff, nicht den Vorrat des Anzugs.|El juego solo envía el oxígeno en sangre, no la reserva del traje.
battements par minute|beats per minute|Schläge pro Minute|latidos por minuto
Hors ligne|Offline|Offline|Sin conexión
Entrez dans l'univers pour voir vos données|Enter the universe to see your data|Betritt das Universum, um deine Daten zu sehen|Entra en el universo para ver tus datos
Connectez le jeu pour commencer|Connect the game to start|Verbinde das Spiel, um zu beginnen|Conecta el juego para empezar
Altitude|Altitude|Höhe|Altitud
Hauteur sol|Height above ground|Höhe über Grund|Altura sobre el suelo
Propulsion|Propulsion|Antrieb|Propulsión
Hydrogène|Hydrogen|Wasserstoff|Hidrógeno
Carburant quantum|Quantum fuel|Quantumtreibstoff|Combustible quantum
Boost critique|Boost critical|Boost kritisch|Boost crítico
Boost engagé|Boost engaged|Boost aktiv|Boost activado
Force G|G-force|G-Kraft|Fuerza G
{0} G, max {1}|{0} G, max {1}|{0} G, max. {1}|{0} G, máx. {1}
Vitesse verticale|Vertical speed|Vertikalgeschwindigkeit|Velocidad vertical
Vitesse|Speed|Geschwindigkeit|Velocidad
Pouls|Pulse|Puls|Pulso
Température|Temperature|Temperatur|Temperatura
Dégâts|Damage|Schäden|Daños
Coque|Hull|Hülle|Casco
Alerte majeure|Major alert|Schwere Warnung|Alerta grave
Alerte mineure|Minor alert|Leichte Warnung|Alerta leve
Pièces touchées|Damaged parts|Beschädigte Teile|Piezas dañadas
Non transmises par le jeu|Not sent by the game|Vom Spiel nicht gesendet|El juego no las envía
Dernier vaisseau|Last ship|Letztes Schiff|Última nave
Modèle|Model|Modell|Modelo
Relevé à|Read at|Erfasst um|Leído a las
Vaisseau|Ship|Schiff|Nave
Mode|Mode|Modus|Modo
en préparation|spooling|wird vorbereitet|preparando
Train|Landing gear|Fahrwerk|Tren de aterrizaje
Posé|Landed|Gelandet|Aterrizado
Oui|Yes|Ja|Sí
Non|No|Nein|No
Portes|Doors|Türen|Puertas
Ouvertes|Open|Offen|Abiertas
Fermées|Closed|Geschlossen|Cerradas
Verrous|Locks|Verriegelung|Cerraduras
Verrouillés|Locked|Verriegelt|Bloqueadas
Ouverts|Unlocked|Entriegelt|Desbloqueadas
Feux|Lights|Lichter|Luces
Allumés|On|An|Encendidas
Éteints|Off|Aus|Apagadas
Dimensions|Dimensions|Abmessungen|Dimensiones
État|State|Zustand|Estado
Montée en charge|Spool-up|Aufladung|Carga
Calibration|Calibration|Kalibrierung|Calibración
Destination|Destination|Ziel|Destino
Arrivée dans|Arriving in|Ankunft in|Llegada en
Distance|Distance|Entfernung|Distancia
Position|Position|Position|Posición
Assistances de vol|Flight assists|Flugassistenten|Asistencias de vuelo
Énergie|Power|Energie|Energía
Armement|Weapons|Bewaffnung|Armamento
Arme {0}|Weapon {0}|Waffe {0}|Arma {0}
Bloquée|Blocked|Blockiert|Bloqueada
Éteinte|Off|Aus|Apagada
Contrat suivi|Tracked contract|Verfolgter Auftrag|Contrato seguido
Mission|Mission|Mission|Misión
Objectif|Objective|Ziel|Objetivo
Avancement|Progress|Fortschritt|Progreso
Temps restant|Time left|Verbleibende Zeit|Tiempo restante
Performances|Performance|Leistung|Rendimiento
Images par seconde|Frames per second|Bilder pro Sekunde|Fotogramas por segundo
Mémoire vidéo|Video memory|Grafikspeicher|Memoria de vídeo
{0} Go|{0} GB|{0} GB|{0} GB
Latence|Latency|Latenz|Latencia
Perte de paquets|Packet loss|Paketverlust|Pérdida de paquetes
Serveur|Server|Server|Servidor
{0} ips|{0} fps|{0} fps|{0} fps
Derniers événements|Latest events|Letzte Ereignisse|Últimos eventos
Lieu|Place|Ort|Lugar
Inconnu|Unknown|Unbekannt|Desconocido
Juridiction|Jurisdiction|Gerichtsbarkeit|Jurisdicción
Aucune|None|Keine|Ninguna
Aucun|None|Keine|Ninguno
Zone d'armistice|Armistice zone|Waffenstillstandszone|Zona de armisticio
Solde|Balance|Kontostand|Saldo
Rôle|Role|Rolle|Rol
Poste|Station|Posten|Puesto
Envoyée|Sent|Gesendet|Enviada
Trop rapide|Too fast|Zu schnell|Demasiado rápido
Indisponible ici|Not available here|Hier nicht verfügbar|No disponible aquí
Non autorisée|Not allowed|Nicht erlaubt|No permitida
Échec|Failed|Fehlgeschlagen|Error
Maintien refusé|Hold refused|Halten abgelehnt|Pulsación rechazada
Bloquée par le jeu|Blocked by the game|Vom Spiel blockiert|Bloqueada por el juego
Connectez d'abord le jeu.|Connect the game first.|Verbinde zuerst das Spiel.|Conecta primero el juego.
La phrase secrète a changé. Copiez la nouvelle dans les options du jeu.|The passphrase has changed. Copy the new one from the game options.|Die Passphrase hat sich geändert. Kopiere die neue aus den Spieloptionen.|La frase secreta ha cambiado. Copia la nueva en las opciones del juego.
Le jeu ne répond pas.|The game is not responding.|Das Spiel antwortet nicht.|El juego no responde.
Le jeu met trop de temps à répondre.|The game is taking too long to respond.|Das Spiel braucht zu lange für eine Antwort.|El juego tarda demasiado en responder.
Console arrêtée|Console stopped|Konsole beendet|Consola parada
Maintenir|Hold|Halten|Mantener
Retirer du cockpit|Remove from the cockpit|Aus dem Cockpit entfernen|Quitar de la cabina
Épingler au cockpit|Pin to the cockpit|Ans Cockpit anheften|Fijar en la cabina
Aucune commande ne correspond.|No command matches.|Kein passender Befehl.|Ninguna orden coincide.
Ouvrez Commandes et cliquez sur ☆ pour garder vos commandes favorites ici.|Open Commands and click ☆ to keep your favourite commands here.|Öffne Befehle und klicke auf ☆, um deine Favoriten hier zu behalten.|Abre Órdenes y haz clic en ☆ para tener aquí tus favoritas.
Liste indisponible ({0}). Vérifiez que Game Telemetry Actions est sur Oui dans les options du jeu.|List unavailable ({0}). Check that Game Telemetry Actions is on in the game options.|Liste nicht verfügbar ({0}). Prüfe, ob Game Telemetry Actions in den Spieloptionen eingeschaltet ist.|Lista no disponible ({0}). Comprueba que Game Telemetry Actions está activado en las opciones del juego.
{0} commandes proposées par le jeu. Chaque clic en envoie une seule. Si tout échoue, mettez Game Telemetry Actions sur Oui.|{0} commands offered by the game. Each click sends just one. If everything fails, turn on Game Telemetry Actions.|{0} Befehle vom Spiel angeboten. Jeder Klick sendet genau einen. Wenn alles fehlschlägt, schalte Game Telemetry Actions ein.|{0} órdenes ofrecidas por el juego. Cada clic envía solo una. Si todo falla, activa Game Telemetry Actions.
Le jeu ne propose aucune commande. Mettez Game Telemetry Actions sur Oui dans ses options, puis rechargez.|The game offers no commands. Turn on Game Telemetry Actions in its options, then reload.|Das Spiel bietet keine Befehle an. Schalte Game Telemetry Actions in den Optionen ein und lade neu.|El juego no ofrece ninguna orden. Activa Game Telemetry Actions en sus opciones y recarga.
{0} champs affichés sur {1} reçus. Le jeu n'envoie que ceux qui s'appliquent à votre situation.|{0} fields shown out of {1} received. The game only sends those that apply to your situation.|{0} von {1} empfangenen Feldern angezeigt. Das Spiel sendet nur, was zu deiner Lage passt.|{0} campos mostrados de {1} recibidos. El juego solo envía los que se aplican a tu situación.
Aucune donnée. Connectez le jeu.|No data. Connect the game.|Keine Daten. Verbinde das Spiel.|Sin datos. Conecta el juego.
Joueur|Player|Spieler|Jugador
Organisation|Organisation|Organisation|Organización
Membres d'une organisation|Members of an organisation|Mitglieder einer Organisation|Miembros de una organización
Chercher une organisation|Search for an organisation|Organisation suchen|Buscar una organización
Vaisseau par nom|Ship by name|Schiff nach Name|Nave por nombre
Vaisseaux par type|Ships by type|Schiffe nach Typ|Naves por tipo
Vaisseaux d'un constructeur|Ships by manufacturer|Schiffe eines Herstellers|Naves de un fabricante
Tous les vaisseaux|All ships|Alle Schiffe|Todas las naves
Constructeurs|Manufacturers|Hersteller|Fabricantes
Chercher sur la carte|Search the map|Karte durchsuchen|Buscar en el mapa
Systèmes stellaires|Star systems|Sternensysteme|Sistemas estelares
Système par nom|System by name|System nach Name|Sistema por nombre
Objets d'un système|Objects in a system|Objekte eines Systems|Objetos de un sistema
Itinéraire|Route|Route|Ruta
Points de saut|Jump points|Sprungpunkte|Puntos de salto
Affiliations|Affiliations|Zugehörigkeiten|Afiliaciones
Espèces|Species|Spezies|Especies
Feuille de route|Roadmap|Roadmap|Hoja de ruta
Équipes de développement|Development teams|Entwicklungsteams|Equipos de desarrollo
Livrables en développement|Deliverables in development|Inhalte in Entwicklung|Entregables en desarrollo
Financement|Funding|Finanzierung|Financiación
Télémétrie des joueurs|Player telemetry|Spielertelemetrie|Telemetría de los jugadores
Versions du jeu|Game versions|Spielversionen|Versiones del juego
Mon quota|My quota|Mein Kontingent|Mi cuota
Pseudo RSI|RSI handle|RSI-Handle|Alias de RSI
Identifiant, ex. CORP|Identifier, e.g. CORP|Kennung, z. B. CORP|Identificador, p. ej. CORP
Identifiant|Identifier|Kennung|Identificador
Page|Page|Seite|Página
Nom|Name|Name|Nombre
Nom, ex. {0}|Name, e.g. {0}|Name, z. B. {0}|Nombre, p. ej. {0}
Code, ex. {0}|Code, e.g. {0}|Code, z. B. {0}|Código, p. ej. {0}
Planète, système|Planet, system|Planet, System|Planeta, sistema
Code du système|System code|Systemcode|Código del sistema
Départ|From|Start|Salida
Arrivée|To|Ziel|Llegada
Version|Version|Version|Versión
Élément {0}|Item {0}|Element {0}|Elemento {0}
Interrogation en cours…|Querying…|Abfrage läuft…|Consultando…
Données du {0}|Data from {0}|Daten vom {0}|Datos del {0}
Clé absente ou refusée. Cliquez sur Clé d'accès pour en saisir une.|Key missing or refused. Click Access key to enter one.|Schlüssel fehlt oder abgelehnt. Klicke auf Zugangsschlüssel, um einen einzugeben.|Falta la clave o se ha rechazado. Haz clic en Clave de acceso para introducir una.
Aucun résultat pour cette recherche.|No results for this search.|Keine Ergebnisse für diese Suche.|Sin resultados para esta búsqueda.
Quota atteint. Réessayez plus tard.|Quota reached. Try again later.|Kontingent erreicht. Versuche es später erneut.|Cuota alcanzada. Inténtalo más tarde.
Réponse inattendue du service.|Unexpected response from the service.|Unerwartete Antwort des Dienstes.|Respuesta inesperada del servicio.
Chemin non autorisé|Path not allowed|Pfad nicht erlaubt|Ruta no permitida
Réponse illisible|Unreadable response|Antwort nicht lesbar|Respuesta ilegible
Service injoignable ({0})|Service unreachable ({0})|Dienst nicht erreichbar ({0})|Servicio inaccesible ({0})
Consomme votre quota : 1 requête sur 500 par jour, ou 50 pour le catalogue de vaisseaux|Uses your quota: 1 request out of 500 a day, or 50 for the ship catalogue|Verbraucht dein Kontingent: 1 von 500 Anfragen pro Tag, oder 50 für den Schiffskatalog|Consume tu cuota: 1 petición de 500 al día, o 50 para el catálogo de naves
Fermez la fenêtre noire de la console pour l'arrêter.|Close the console's black window to stop it.|Schließe das schwarze Konsolenfenster, um sie zu beenden.|Cierra la ventana negra de la consola para pararla.
Console arrêtée. Vous pouvez fermer cette fenêtre.|Console stopped. You can close this window.|Konsole beendet. Du kannst dieses Fenster schließen.|Consola parada. Puedes cerrar esta ventana.
La console est arrêtée. Relancez ConsoleDeBord.|The console is stopped. Start ConsoleDeBord again.|Die Konsole ist beendet. Starte ConsoleDeBord erneut.|La consola está parada. Vuelve a iniciar ConsoleDeBord.
Téléchargement : {0} Mo sur environ 200|Downloading: {0} MB of about 200|Download: {0} MB von etwa 200|Descargando: {0} MB de unos 200
Préparation des données…|Preparing the data…|Daten werden vorbereitet…|Preparando los datos…
Le téléchargement a échoué. Vérifiez votre connexion internet et réessayez.|The download failed. Check your internet connection and try again.|Der Download ist fehlgeschlagen. Prüfe deine Internetverbindung und versuche es erneut.|La descarga ha fallado. Comprueba tu conexión a internet e inténtalo de nuevo.
Les données du wiki ont changé de forme et n'ont pas pu être préparées. Le reste de la console fonctionne.|The wiki data has changed format and could not be prepared. The rest of the console works.|Das Format der Wiki-Daten hat sich geändert, sie konnten nicht vorbereitet werden. Der Rest der Konsole funktioniert.|Los datos del wiki han cambiado de formato y no se han podido preparar. El resto de la consola funciona.
La carte, les missions et les fiches de vaisseaux ne sont pas encore sur ce PC. Elles viennent du wiki Star Citizen (environ 200 Mo, une seule fois).|The map, missions and ship sheets are not on this PC yet. They come from the Star Citizen wiki (about 200 MB, once only).|Karte, Missionen und Schiffsdaten sind noch nicht auf diesem PC. Sie stammen aus dem Star Citizen Wiki (etwa 200 MB, einmalig).|El mapa, las misiones y las fichas de naves aún no están en este PC. Vienen del wiki de Star Citizen (unos 200 MB, una sola vez).
Photos : {0} sur {1}|Pictures: {0} of {1}|Bilder: {0} von {1}|Fotos: {0} de {1}
{0} photos de vaisseaux et d'équipement à télécharger ({1} Mo, depuis starcitizen.tools).|{0} ship and equipment pictures to download ({1} MB, from starcitizen.tools).|{0} Schiffs- und Ausrüstungsbilder zum Herunterladen ({1} MB, von starcitizen.tools).|{0} fotos de naves y equipo por descargar ({1} MB, desde starcitizen.tools).
Collez la phrase secrète copiée dans le jeu.|Paste the passphrase copied from the game.|Füge die im Spiel kopierte Passphrase ein.|Pega la frase secreta copiada en el juego.
Phrase effacée de ce PC.|Passphrase erased from this PC.|Passphrase von diesem PC gelöscht.|Frase borrada de este PC.
Collez une clé valide.|Paste a valid key.|Füge einen gültigen Schlüssel ein.|Pega una clave válida.
Clé enregistrée. Lancez une recherche.|Key saved. Run a search.|Schlüssel gespeichert. Starte eine Suche.|Clave guardada. Haz una búsqueda.
Clé effacée de ce PC.|Key erased from this PC.|Schlüssel von diesem PC gelöscht.|Clave borrada de este PC.
Connexion…|Connecting…|Verbinden…|Conectando…
Démonstration|Demo|Demo|Demostración
En direct|Live|Live|En directo
Jeu injoignable|Game unreachable|Spiel nicht erreichbar|Juego inaccesible
Phrase refusée|Passphrase refused|Passphrase abgelehnt|Frase rechazada
Connectez le jeu pour voir les commandes.|Connect the game to see the commands.|Verbinde das Spiel, um die Befehle zu sehen.|Conecta el juego para ver las órdenes.
Missile en approche|Missile incoming|Rakete im Anflug|Misil en camino
Missile|Missile|Rakete|Misil
Risque de collision|Collision risk|Kollisionsgefahr|Riesgo de colisión
Collision|Collision|Kollision|Colisión
Coque critique|Hull critical|Hülle kritisch|Casco crítico
Boucliers à terre|Shields down|Schilde ausgefallen|Escudos caídos
Oxygène bas|Oxygen low|Wenig Sauerstoff|Oxígeno bajo
Santé basse|Health low|Gesundheit niedrig|Salud baja
Panne d'un système|System failure|Systemausfall|Fallo de un sistema
Panne système|System failure|Systemausfall|Fallo de sistema
Hydrogène bas|Hydrogen low|Wenig Wasserstoff|Hidrógeno bajo
Carburant quantum bas|Quantum fuel low|Wenig Quantumtreibstoff|Combustible quantum bajo
Température du corps anormale|Abnormal body temperature|Ungewöhnliche Körpertemperatur|Temperatura corporal anormal
Température corporelle|Body temperature|Körpertemperatur|Temperatura corporal
Il faut boire|You need to drink|Du musst trinken|Tienes que beber
Pensez à boire|Remember to drink|Denk ans Trinken|Recuerda beber
Il faut manger|You need to eat|Du musst essen|Tienes que comer
Pensez à manger|Remember to eat|Denk ans Essen|Recuerda comer
Contrat bientôt expiré|Contract about to expire|Auftrag läuft bald ab|Contrato a punto de caducar
Arrivée d'un saut quantum|Arrival from a quantum jump|Ankunft nach einem Quantumsprung|Llegada de un salto quantum
Hauteur à l'atterrissage|Height when landing|Höhe bei der Landung|Altura al aterrizar
Arrivée : {0}|Arrived: {0}|Angekommen: {0}|Llegada: {0}
Fin du saut quantum|Quantum jump complete|Quantumsprung beendet|Fin del salto quantum
Zone d'armistice : armes interdites|Armistice zone: weapons forbidden|Waffenstillstandszone: Waffen verboten|Zona de armisticio: armas prohibidas
Vous quittez la zone d'armistice|You are leaving the armistice zone|Du verlässt die Waffenstillstandszone|Sales de la zona de armisticio
Fin d'armistice|End of armistice|Ende des Waffenstillstands|Fin del armisticio
Attention, crime stat {0}|Warning, crime stat {0}|Achtung, Crime Stat {0}|Atención, crime stat {0}
{0} m du sol|{0} m above ground|{0} m über Grund|{0} m del suelo
Terminé : {0}|Finished: {0}|Fertig: {0}|Terminado: {0}
Prêt au vol|Flight ready|Flugbereit|Listo para volar
Contacter la tour|Contact the tower|Tower rufen|Contactar con la torre
Vision nocturne|Night vision|Nachtsicht|Visión nocturna
Changer de mode|Change mode|Modus wechseln|Cambiar de modo
Mode quantum|Quantum mode|Quantummodus|Modo quantum
Lancer ou arrêter le saut|Start or stop the jump|Sprung starten oder abbrechen|Iniciar o detener el salto
Mode vol|Flight mode|Flugmodus|Modo vuelo
Mode tir|Gun mode|Waffenmodus|Modo disparo
Mode scan|Scan mode|Scanmodus|Modo escaneo
Ping radar|Radar ping|Radar-Ping|Ping de radar
Scanner|Scan target|Scannen|Escanear
Élargir le scan|Widen the scan|Scan aufweiten|Ampliar el escaneo
Resserrer le scan|Narrow the scan|Scan verengen|Estrechar el escaneo
Limiteur de vitesse|Speed limiter|Tempobegrenzer|Limitador de velocidad
Aide de proximité|Proximity assist|Annäherungshilfe|Asistente de proximidad
Énergie armes|Weapon power|Waffenenergie|Energía de armas
Énergie boucliers|Shield power|Schildenergie|Energía de escudos
Appeler la cible|Hail the target|Ziel rufen|Llamar al objetivo
Demander l'amarrage|Request docking|Andocken anfragen|Pedir acoplamiento
Mode minage|Mining mode|Bergbaumodus|Modo minería
Changer de laser|Change laser|Laser wechseln|Cambiar de láser
Module {0}|Module {0}|Modul {0}|Módulo {0}
Larguer le minerai instable|Jettison volatile ore|Instabiles Erz abwerfen|Soltar el mineral inestable
Mode récupération|Salvage mode|Bergungsmodus|Modo salvamento
Toutes les têtes|All heads|Alle Köpfe|Todos los cabezales
Tête gauche|Left head|Linker Kopf|Cabezal izquierdo
Tête droite|Right head|Rechter Kopf|Cabezal derecho
Fracturer|Fracture|Zerbrechen|Fracturar
Désintégrer|Disintegrate|Zersetzen|Desintegrar
Écarter les faisceaux|Widen the beams|Strahlen spreizen|Separar los haces
Rapprocher les faisceaux|Narrow the beams|Strahlen zusammenführen|Juntar los haces
Carte stellaire|Star map|Sternenkarte|Mapa estelar
Lampe torche|Flashlight|Taschenlampe|Linterna
Casque|Helmet|Helm|Casco
Essuyer la visière|Wipe the visor|Visier abwischen|Limpiar el visor
Faire signe|Wave|Winken|Saludar
Voyage quantum|Quantum travel|Quantumreise|Viaje quantum
En vol|In flight|Im Flug|En vuelo
À un poste d'équipage|At a crew station|An einer Crewstation|En un puesto de tripulación
Confirmer ?|Confirm?|Bestätigen?|¿Confirmar?
À l'arrivée, environ|On arrival, about|Bei Ankunft, etwa|A la llegada, unos
À l'arrivée|On arrival|Bei Ankunft|A la llegada
Calcul…|…|…|…
Toutes les armes|All weapons|Alle Waffen|Todas las armas
Leurres et paillettes|Decoys and noise|Köder und Düppel|Señuelos y ruido
Réacteur et moteurs allumés|Power plant and engines on|Reaktor und Triebwerke an|Reactor y motores encendidos
Refroidissement et survie allumés|Cooling and life support on|Kühlung und Lebenserhaltung an|Refrigeración y soporte vital encendidos
Boucliers allumés|Shields on|Schilde an|Escudos encendidos
Portes fermées|Doors closed|Türen geschlossen|Puertas cerradas
Hydrogène à {0}|Hydrogen at {0}|Wasserstoff bei {0}|Hidrógeno al {0}
Carburant quantum à {0}|Quantum fuel at {0}|Quantumtreibstoff bei {0}|Combustible quantum al {0}
Coque à {0}|Hull at {0}|Hülle bei {0}|Casco al {0}
À vérifier : {0}|To check: {0}|Zu prüfen: {0}|Por revisar: {0}
Aucune alerte des systèmes|No system alerts|Keine Systemwarnungen|Sin alertas de sistemas
Aucune commande reçue du jeu. Mettez Game Telemetry Actions sur Oui dans ses options.|No commands received from the game. Turn on Game Telemetry Actions in its options.|Keine Befehle vom Spiel erhalten. Schalte Game Telemetry Actions in den Optionen ein.|No se han recibido órdenes del juego. Activa Game Telemetry Actions en sus opciones.
Vers {0}|To {0}|Nach {0}|Hacia {0}
{0} point à voir avant de décoller|{0} item to check before take-off|{0} Punkt vor dem Start zu prüfen|{0} punto por revisar antes de despegar
{0} points à voir avant de décoller|{0} items to check before take-off|{0} Punkte vor dem Start zu prüfen|{0} puntos por revisar antes de despegar
Prêt au décollage|Ready for take-off|Startbereit|Listo para despegar
Bon|OK|OK|Bien
À voir|Check|Prüfen|Revisar
Résultat|Net result|Ergebnis|Resultado
Par heure|Per hour|Pro Stunde|Por hora
Après 5 min de jeu|After 5 min of play|Nach 5 Min. Spielzeit|Tras 5 min de juego
Gagné|Earned|Verdient|Ganado
Dépensé|Spent|Ausgegeben|Gastado
Temps de jeu|Play time|Spielzeit|Tiempo de juego
Dont en vol|In flight|Davon im Flug|De ello en vuelo
Sauts quantum|Quantum jumps|Quantumsprünge|Saltos quantum
Morts|Deaths|Tode|Muertes
Retirer {0}|Remove {0}|{0} entfernen|Quitar {0}
{0}, et {1} autre|{0}, and {1} more|{0} und {1} weitere|{0} y {1} más
{0}, et {1} autres|{0}, and {1} more|{0} und {1} weitere|{0} y {1} más
La mini-fenêtre demande Chrome ou Edge. Ouvrez-y cette page.|The mini window needs Chrome or Edge. Open this page there.|Das Mini-Fenster braucht Chrome oder Edge. Öffne diese Seite dort.|La miniventana necesita Chrome o Edge. Abre allí esta página.
Le navigateur a refusé d'ouvrir la mini-fenêtre.|The browser refused to open the mini window.|Der Browser hat das Mini-Fenster nicht geöffnet.|El navegador no ha querido abrir la miniventana.
Ce navigateur n'a pas de voix.|This browser has no voice.|Dieser Browser hat keine Stimme.|Este navegador no tiene voz.
Voix activée|Voice on|Stimme eingeschaltet|Voz activada
Volume réglé|Volume set|Lautstärke eingestellt|Volumen ajustado
Aucun réseau trouvé, utilisez l'USB|No network found, use USB|Kein Netzwerk gefunden, nutze USB|No se ha encontrado ninguna red, usa USB
Code utilisé ou expiré|Code used or expired|Code verwendet oder abgelaufen|Código usado o caducado
Valable encore {0}. Aucun appareil relié.|Valid for {0} more. No device connected.|Noch {0} gültig. Kein Gerät verbunden.|Válido {0} más. Ningún dispositivo conectado.
Valable encore {0}. {1} appareil relié.|Valid for {0} more. {1} device connected.|Noch {0} gültig. {1} Gerät verbunden.|Válido {0} más. {1} dispositivo conectado.
Valable encore {0}. {1} appareils reliés.|Valid for {0} more. {1} devices connected.|Noch {0} gültig. {1} Geräte verbunden.|Válido {0} más. {1} dispositivos conectados.
Aucun appareil relié.|No device connected.|Kein Gerät verbunden.|Ningún dispositivo conectado.
{0} appareil relié.|{0} device connected.|{0} Gerät verbunden.|{0} dispositivo conectado.
{0} appareils reliés.|{0} devices connected.|{0} Geräte verbunden.|{0} dispositivos conectados.
Nouveau code|New code|Neuer Code|Código nuevo
Le port est déjà pris par un autre programme.|The port is already used by another program.|Der Port wird bereits von einem anderen Programm verwendet.|El puerto ya lo usa otro programa.
Liaison en cours…|Connecting…|Verbindung wird hergestellt…|Conectando…
Tablette reliée. Ouvrez l'adresse ci-dessus sur la tablette.|Tablet connected. Open the address above on the tablet.|Tablet verbunden. Öffne die oben genannte Adresse auf dem Tablet.|Tableta conectada. Abre en ella la dirección de arriba.
Il manque l'outil adb de Google. Téléchargez « SDK Platform-Tools » sur developer.android.com et placez le dossier platform-tools ici : {0}|Google's adb tool is missing. Download "SDK Platform-Tools" from developer.android.com and put the platform-tools folder here: {0}|Googles adb-Werkzeug fehlt. Lade „SDK Platform-Tools“ von developer.android.com herunter und lege den Ordner platform-tools hier ab: {0}|Falta la herramienta adb de Google. Descarga «SDK Platform-Tools» de developer.android.com y pon la carpeta platform-tools aquí: {0}
Acceptez le débogage USB sur la tablette, puis cliquez à nouveau.|Accept USB debugging on the tablet, then click again.|Bestätige das USB-Debugging auf dem Tablet und klicke erneut.|Acepta la depuración USB en la tableta y haz clic otra vez.
Tablette introuvable. Vérifiez le câble et le débogage USB.|Tablet not found. Check the cable and USB debugging.|Tablet nicht gefunden. Prüfe das Kabel und das USB-Debugging.|No se encuentra la tableta. Revisa el cable y la depuración USB.
La liaison a échoué. Débranchez la tablette, rebranchez-la et réessayez.|The connection failed. Unplug the tablet, plug it back in and try again.|Die Verbindung ist fehlgeschlagen. Stecke das Tablet aus und wieder ein und versuche es erneut.|La conexión ha fallado. Desconecta la tableta, vuelve a conectarla e inténtalo de nuevo.
Étoile|Star|Stern|Estrella
Planète|Planet|Planet|Planeta
Lune|Moon|Mond|Luna
Zone d'atterrissage|Landing zone|Landezone|Zona de aterrizaje
Station|Station|Station|Estación
Avant-poste|Outpost|Außenposten|Puesto avanzado
Astéroïde|Asteroid|Asteroid|Asteroide
système|system|System|sistema
En quantum vers {0}, encore {1}|In quantum to {0}, {1} left|Im Quantumflug nach {0}, noch {1}|En quantum hacia {0}, faltan {1}
En quantum vers {0}, départ inconnu|In quantum to {0}, origin unknown|Im Quantumflug nach {0}, Start unbekannt|En quantum hacia {0}, origen desconocido
Vous êtes à {0}|You are at {0}|Du bist bei {0}|Estás en {0}
Vous êtes à {0}, près de {1}|You are at {0}, near {1}|Du bist bei {0}, in der Nähe von {1}|Estás en {0}, cerca de {1}
Dans l'espace, dernier lieu connu : {0}|In space, last known place: {0}|Im Weltraum, letzter bekannter Ort: {0}|En el espacio, último lugar conocido: {0}
Dans le système {0}, position précise inconnue|In the {0} system, exact position unknown|Im System {0}, genaue Position unbekannt|En el sistema {0}, posición exacta desconocida
{0} n'est pas sur la carte|{0} is not on the map|{0} ist nicht auf der Karte|{0} no está en el mapa
Position inconnue. Connectez le jeu et entrez dans l'univers.|Position unknown. Connect the game and enter the universe.|Position unbekannt. Verbinde das Spiel und betritt das Universum.|Posición desconocida. Conecta el juego y entra en el universo.
Vous|You|Du|Tú
Rayon {0}|Radius {0}|Radius {0}|Radio {0}
Distance approximative {0}|Approximate distance {0}|Ungefähre Entfernung {0}|Distancia aproximada {0}
Distance {0}|Distance {0}|Entfernung {0}|Distancia {0}
Résultats|Results|Ergebnisse|Resultados
Aucun lieu trouvé|No place found|Kein Ort gefunden|Ningún lugar encontrado
Lieux publics relevés par le wiki Star Citizen (version {0}). Les lieux au sol tournent avec leur planète, leur place y est donc indicative.|Public places recorded by the Star Citizen wiki (version {0}). Places on the ground rotate with their planet, so their position is indicative.|Öffentliche Orte aus dem Star Citizen Wiki (Version {0}). Orte am Boden drehen sich mit ihrem Planeten, ihre Lage ist daher nur ein Anhaltspunkt.|Lugares públicos recogidos por el wiki de Star Citizen (versión {0}). Los lugares en superficie giran con su planeta, así que su posición es orientativa.
La carte n'est pas encore téléchargée. Utilisez le bouton en haut de la page, sur le PC.|The map is not downloaded yet. Use the button at the top of the page, on the PC.|Die Karte ist noch nicht heruntergeladen. Nutze die Schaltfläche oben auf der Seite, am PC.|El mapa aún no está descargado. Usa el botón de la parte superior de la página, en el PC.
Terminé|Completed|Abgeschlossen|Completado
Échoué|Failed|Fehlgeschlagen|Fallido
Abandonné|Abandoned|Abgebrochen|Abandonado
Retiré|Withdrawn|Zurückgezogen|Retirado
Expiré|Expired|Abgelaufen|Caducado
Suivi en jeu|Tracked in game|Im Spiel verfolgt|Seguido en el juego
En cours|In progress|Läuft|En curso
Aucun contrat accepté depuis le lancement du jeu.|No contract accepted since the game started.|Seit Spielstart kein Auftrag angenommen.|Ningún contrato aceptado desde que se inició el juego.
Donneur inconnu|Unknown contractor|Unbekannter Auftraggeber|Contratante desconocido
et|and|und|y
Illégal|Illegal|Illegal|Ilegal
Rang requis : {0}|Rank required: {0}|Benötigter Rang: {0}|Rango necesario: {0}
Rang requis : {0} (trop haut pour vous)|Rank required: {0} (too high for you)|Benötigter Rang: {0} (zu hoch für dich)|Rango necesario: {0} (demasiado alto para ti)
Rang requis non indiqué|Rank required not stated|Benötigter Rang nicht angegeben|Rango necesario no indicado
Prime calculée en jeu|Reward calculated in game|Belohnung wird im Spiel berechnet|Recompensa calculada en el juego
{0} réputation|{0} reputation|{0} Ruf|{0} de reputación
{0} réputation {1}|{0} reputation {1}|{0} Ruf {1}|{0} de reputación {1}
À faire|To do|Merken|Pendiente
Missions que le catalogue propose à votre position : {0}. Votre rang, votre CrimeStat et le serveur peuvent en masquer dans le mobiGlas.|Missions the catalogue offers at your position: {0}. Your rank, your CrimeStat and the server may hide some in the mobiGlas.|Missionen, die der Katalog an deinem Standort anbietet: {0}. Dein Rang, dein CrimeStat und der Server können einige im mobiGlas ausblenden.|Misiones que el catálogo ofrece en tu posición: {0}. Tu rango, tu CrimeStat y el servidor pueden ocultar algunas en el mobiGlas.
Position inconnue : toutes les missions sont affichées. Connectez le jeu et entrez dans l'univers.|Position unknown: all missions are shown. Connect the game and enter the universe.|Position unbekannt: Alle Missionen werden angezeigt. Verbinde das Spiel und betritt das Universum.|Posición desconocida: se muestran todas las misiones. Conecta el juego y entra en el universo.
{0} missions, les {1} premières sont affichées|{0} missions, the first {1} are shown|{0} Missionen, die ersten {1} werden angezeigt|{0} misiones, se muestran las {1} primeras
{0} missions|{0} missions|{0} Missionen|{0} misiones
{0} mission|{0} mission|{0} Mission|{0} misión
Aucune mission à faire. Cliquez sur « À faire » dans la liste.|No missions to do. Click "To do" in the list.|Keine gemerkten Missionen. Klicke in der Liste auf „Merken“.|No hay misiones pendientes. Haz clic en «Pendiente» en la lista.
Aucune mission ne correspond.|No mission matches.|Keine passende Mission.|Ninguna misión coincide.
Afficher la suite|Show more|Mehr anzeigen|Mostrar más
Votre rang chez {0}|Your rank with {0}|Dein Rang bei {0}|Tu rango con {0}
Rang non noté|Rank not noted|Rang nicht eingetragen|Rango sin anotar
Prochain rang : {0}, à {1} points|Next rank: {0}, at {1} points|Nächster Rang: {0}, ab {1} Punkten|Siguiente rango: {0}, a los {1} puntos
Rang maximal|Highest rank|Höchster Rang|Rango máximo
Voir ses missions|See its missions|Missionen ansehen|Ver sus misiones
Le catalogue n'est pas encore téléchargé. Utilisez le bouton en haut de la page, sur le PC.|The catalogue is not downloaded yet. Use the button at the top of the page, on the PC.|Der Katalog ist noch nicht heruntergeladen. Nutze die Schaltfläche oben auf der Seite, am PC.|El catálogo aún no está descargado. Usa el botón de la parte superior de la página, en el PC.
Tous les donneurs|All contractors|Alle Auftraggeber|Todos los contratantes
Tous les types|All types|Alle Typen|Todos los tipos
Tous les systèmes|All systems|Alle Systeme|Todos los sistemas
Là où je suis|Where I am|Wo ich bin|Donde estoy
Catalogue de la version {0} du jeu, fourni par Star Citizen Wiki, en anglais. Il liste ce qui peut exister, pas ce qui vous est proposé en ce moment.|Catalogue for game version {0}, provided by Star Citizen Wiki, in English. It lists what can exist, not what is offered to you right now.|Katalog der Spielversion {0}, bereitgestellt vom Star Citizen Wiki, auf Englisch. Er zeigt, was es geben kann, nicht was dir gerade angeboten wird.|Catálogo de la versión {0} del juego, ofrecido por Star Citizen Wiki, en inglés. Muestra lo que puede existir, no lo que se te ofrece ahora.
Connectez le jeu pour ouvrir le mobiGlas.|Connect the game to open the mobiGlas.|Verbinde das Spiel, um das mobiGlas zu öffnen.|Conecta el juego para abrir el mobiGlas.
Élimination|Elimination|Eliminierung|Eliminación
Transport|Hauling|Transport|Transporte
Autre|Other|Andere|Otras
Primes|Bounty hunting|Kopfgeld|Recompensas
Sécurité|Security|Sicherheit|Seguridad
Enquête|Investigation|Ermittlung|Investigación
Récupération d'épaves|Wreck salvage|Wrackbergung|Salvamento de pecios
Plastron|Chest|Brustpanzer|Peto
Bras|Arms|Arme|Brazos
Jambes|Legs|Beine|Piernas
Combinaison|Undersuit|Unteranzug|Traje interior
Sac à dos|Backpack|Rucksack|Mochila
Éméché|Tipsy|Angeheitert|Achispado
Ivre|Drunk|Betrunken|Borracho
Surdose|Overdose|Überdosis|Sobredosis
Inerte|Lifeless|Leblos|Inerte
Critique|Critical|Kritisch|Crítico
Affaibli|Weakened|Geschwächt|Debilitado
Stable|Stable|Stabil|Estable
Lieu inconnu|Unknown place|Unbekannter Ort|Lugar desconocido
Connectez le jeu et entrez dans l'univers|Connect the game and enter the universe|Verbinde das Spiel und betritt das Universum|Conecta el juego y entra en el universo
Respirable|Breathable|Atembar|Respirable
Votre personnage|Your character|Deine Figur|Tu personaje
Dégâts −{0}|Damage −{0}|Schaden −{0}|Daño −{0}
Valeur du plastron|Chest piece value|Wert des Brustpanzers|Valor del peto
Sans plastron|No chest piece|Ohne Brustpanzer|Sin peto
Aucune pièce lue pour le moment|No piece read yet|Noch kein Teil gelesen|Aún no se ha leído ninguna pieza
Arme principale|Primary weapon|Hauptwaffe|Arma principal
Arme de poing|Sidearm|Seitenwaffe|Arma corta
Dernier objet en main|Last item in hand|Zuletzt in der Hand|Último objeto en mano
Outil|Tool|Werkzeug|Herramienta
Légère|Light|Leicht|Ligera
Moyenne|Medium|Mittel|Media
Lourde|Heavy|Schwer|Pesada
Arrêter le direct|Stop the live view|Live-Bild beenden|Detener el directo
Ce navigateur ne sait pas partager une fenêtre. Ouvrez la page dans Chrome, Edge ou Firefox.|This browser cannot share a window. Open the page in Chrome, Edge or Firefox.|Dieser Browser kann kein Fenster teilen. Öffne die Seite in Chrome, Edge oder Firefox.|Este navegador no puede compartir una ventana. Abre la página en Chrome, Edge o Firefox.
Partage annulé.|Sharing cancelled.|Freigabe abgebrochen.|Se ha cancelado la compartición.
Partage impossible ici. Ouvrez la page dans Chrome, Edge ou Firefox.|Sharing is not possible here. Open the page in Chrome, Edge or Firefox.|Freigabe hier nicht möglich. Öffne die Seite in Chrome, Edge oder Firefox.|Aquí no se puede compartir. Abre la página en Chrome, Edge o Firefox.
Dessus|Top|Oben|Arriba
Trois quarts|Three-quarter|Dreiviertel|Tres cuartos
Avant|Front|Vorne|Delante
Côté|Side|Seite|Lado
Arrière|Rear|Hinten|Detrás
Dessous|Bottom|Unten|Abajo
{0}, vue {1}|{0}, view: {1}|{0}, Ansicht: {1}|{0}, vista: {1}
dessus|top|oben|arriba
trois quarts|three-quarter|Dreiviertel|tres cuartos
avant|front|vorne|delante
côté|side|Seite|lado
arrière|rear|hinten|detrás
dessous|bottom|unten|abajo
Modèle illisible.|Unreadable model.|Modell nicht lesbar.|Modelo ilegible.
{0} est enregistré dans ce navigateur.|{0} is saved in this browser.|{0} ist in diesem Browser gespeichert.|{0} está guardado en este navegador.
Ce fichier est illisible.|This file is unreadable.|Diese Datei ist nicht lesbar.|Este archivo es ilegible.
Ce fichier GLB est illisible.|This GLB file is unreadable.|Diese GLB-Datei ist nicht lesbar.|Este archivo GLB es ilegible.
Ce GLB est compressé. Réexportez-le sans compression, depuis Blender par exemple.|This GLB is compressed. Export it again without compression, from Blender for example.|Diese GLB ist komprimiert. Exportiere sie ohne Kompression neu, zum Beispiel aus Blender.|Este GLB está comprimido. Expórtalo sin compresión, por ejemplo desde Blender.
Format de points inconnu.|Unknown point format.|Unbekanntes Punktformat.|Formato de puntos desconocido.
Formats acceptés : GLB, OBJ et STL.|Accepted formats: GLB, OBJ and STL.|Erlaubte Formate: GLB, OBJ und STL.|Formatos aceptados: GLB, OBJ y STL.
Ce fichier ne contient aucune surface.|This file contains no surface.|Diese Datei enthält keine Flächen.|Este archivo no contiene ninguna superficie.
Ce modèle dépasse 1,5 million de triangles. Allégez-le avant de le charger.|This model has more than 1.5 million triangles. Simplify it before loading it.|Dieses Modell hat mehr als 1,5 Millionen Dreiecke. Vereinfache es vor dem Laden.|Este modelo supera 1,5 millones de triángulos. Simplifícalo antes de cargarlo.
Ce modèle contient des points invalides.|This model contains invalid points.|Dieses Modell enthält ungültige Punkte.|Este modelo contiene puntos no válidos.
Photo : {0}, {1}|Picture: {0}, {1}|Bild: {0}, {1}|Foto: {0}, {1}
Livraison pour Shubin|Delivery for Shubin|Lieferung für Shubin|Entrega para Shubin
Récupérer les caisses|Collect the crates|Kisten abholen|Recoger las cajas
Livrer {0} caisses|Deliver {0} crates|{0} Kisten liefern|Entregar {0} cajas
Retirer les forces hostiles|Remove the hostile forces|Feindliche Kräfte ausschalten|Eliminar las fuerzas hostiles
Rejoindre le site minier|Reach the mining site|Zur Mine reisen|Llegar al yacimiento minero
Fin de la prise de contrôle|End of the takeover|Ende der Übernahme|Fin de la toma de control
{0} : {1}|{0}: {1}|{0}: {1}|{0}: {1}
Journal de vol|Flight log|Flugbuch|Diario de vuelo
Exporter en CSV|Export as CSV|Als CSV exportieren|Exportar en CSV
Effacer|Clear|Löschen|Borrar
Votre prochain vol s'inscrira ici : trajet, durée et note d'atterrissage.|Your next flight will be logged here: route, duration and landing grade.|Dein nächster Flug erscheint hier: Strecke, Dauer und Landenote.|Tu próximo vuelo aparecerá aquí: trayecto, duración y nota de aterrizaje.
Contact à {0}|Touchdown at {0}|Aufsetzen mit {0}|Contacto a {0}
contact à {0}|touchdown at {0}|Aufsetzen mit {0}|contacto a {0}
Mort en vol|Died in flight|Im Flug gestorben|Muerte en vuelo
Vaisseau quitté en vol|Left the ship in flight|Schiff im Flug verlassen|Nave abandonada en vuelo
Dernier atterrissage|Last landing|Letzte Landung|Último aterrizaje
Atterrissage {0} : {1}|Landing {0}: {1}|Landung {0}: {1}|Aterrizaje {0}: {1}
Atterrissage {0}|Landing {0}|Landung {0}|Aterrizaje {0}
Note d'atterrissage|Landing grade|Landenote|Nota de aterrizaje
Train rentré|Gear up|Fahrwerk eingefahren|Tren recogido
Descente trop rapide|Descending too fast|Zu schneller Sinkflug|Descenso demasiado rápido
Trop vite|Too fast|Zu schnell|Demasiado rápido
Hydrogène vide dans|Hydrogen empty in|Wasserstoff leer in|Hidrógeno vacío en
vide dans {0}|empty in {0}|leer in {0}|vacío en {0}
moins d'une minute|less than a minute|weniger als einer Minute|menos de un minuto
Masqué|Hidden|Verborgen|Oculto
Mode discret : cacher mon pseudo et mon solde|Discreet mode: hide my handle and balance|Diskreter Modus: Handle und Guthaben verbergen|Modo discreto: ocultar mi alias y mi saldo
Pour diffuser ou partager une capture sans montrer votre compte|To stream or share a screenshot without showing your account|Zum Streamen oder Teilen von Screenshots, ohne dein Konto zu zeigen|Para emitir o compartir capturas sin mostrar tu cuenta
Appel à l'aide|Call for help|Hilferuf|Pedir ayuda
À l'aide !|Help!|Hilfe!|¡Ayuda!
Copié, collez-le dans Discord : {0}|Copied, paste it in Discord: {0}|Kopiert, in Discord einfügen: {0}|Copiado, pégalo en Discord: {0}
Copie un message avec votre lieu et votre état. Rien n'est envoyé : vous le collez où vous voulez.|Copies a message with your location and condition. Nothing is sent: you paste it where you want.|Kopiert eine Nachricht mit deinem Ort und Zustand. Nichts wird gesendet: Du fügst sie ein, wo du willst.|Copia un mensaje con tu lugar y tu estado. No se envía nada: lo pegas donde quieras.
Commencer en plein écran|Start in full screen|Im Vollbild starten|Empezar en pantalla completa
Le navigateur a refusé le plein écran.|The browser refused full screen.|Der Browser hat das Vollbild abgelehnt.|El navegador ha rechazado la pantalla completa.
Sans le plein écran|Without full screen|Ohne Vollbild|Sin pantalla completa
Commencer|Start|Starten|Empezar
L'écran restera allumé tant que cette page est affichée.|The screen stays on while this page is shown.|Der Bildschirm bleibt an, solange diese Seite sichtbar ist.|La pantalla seguirá encendida mientras esta página esté visible.
Journal technique|Technical log|Technisches Protokoll|Registro técnico
Copier|Copy|Kopieren|Copiar
Modifier les boutons|Edit the buttons|Tasten anpassen|Editar los botones
Boutons du Pupitre|Control desk buttons|Tasten des Bedienpults|Botones de Mandos
Situation|Situation|Situation|Situación
Ajouter une commande|Add a command|Befehl hinzufügen|Añadir una orden
Ce réglage est gardé sur cet appareil.|This setting is kept on this device.|Diese Einstellung bleibt auf diesem Gerät.|Este ajuste se guarda en este dispositivo.
Rétablir|Reset|Zurücksetzen|Restablecer
Choisir…|Choose…|Auswählen…|Elegir…
Monter|Move up|Nach oben|Subir
Descendre|Move down|Nach unten|Bajar
Mode SCM|SCM mode|SCM-Modus|Modo SCM
Mode navigation|Navigation mode|Navigationsmodus|Modo navegación
Impact imminent|Impact imminent|Aufprall steht bevor|Impacto inminente
Remontez|Pull up|Hochziehen|Remonta
Un bouclier faiblit|A shield is weakening|Ein Schild wird schwach|Un escudo se debilita
Bouclier faible|Shield low|Schild schwach|Escudo débil
Bouclier {0} faible|{0} shield low|Schild {0} schwach|Escudo {0} débil
gauche|left|links|izquierdo
droit|right|rechts|derecho
Fil de la partie|Game timeline|Spielverlauf|Cronología
Alertes, arrivées et atterrissages s'inscriront ici.|Alerts, arrivals and landings will be listed here.|Warnungen, Ankünfte und Landungen erscheinen hier.|Aquí aparecerán alertas, llegadas y aterrizajes.
Vols : {0}. Temps : {1}. Sauts : {2}.|Flights: {0}. Time: {1}. Jumps: {2}.|Flüge: {0}. Zeit: {1}. Sprünge: {2}.|Vuelos: {0}. Tiempo: {1}. Saltos: {2}.
Équipe|Crew|Team|Equipo
Jouer en équipe|Play as a crew|Als Team spielen|Jugar en equipo
Partagez un point de rendez-vous, une fiche d'opération, un départ et le butin avec vos coéquipiers. Chacun a besoin de la console.|Share a meeting point, an operation sheet, a departure and the loot with your crewmates. Everyone needs the console.|Teile Treffpunkt, Einsatzplan, Abflug und Beute mit deinem Team. Jeder braucht die Konsole.|Comparte un punto de encuentro, una hoja de operación, una salida y el botín con tu equipo. Todos necesitan la consola.
Le nom que verront vos coéquipiers|The name your crewmates will see|Der Name, den dein Team sieht|El nombre que verá tu equipo
Créer une équipe|Create a crew|Team erstellen|Crear un equipo
Vous obtenez un code à donner à vos amis.|You get a code to give to your friends.|Du bekommst einen Code für deine Freunde.|Obtienes un código para dar a tus amigos.
Rejoindre une équipe|Join a crew|Einem Team beitreten|Unirse a un equipo
Code reçu|Code you received|Erhaltener Code|Código recibido
Rejoindre|Join|Beitreten|Unirse
Vos messages passent par Internet, par le relais gratuit|Your messages travel over the Internet, through the free relay|Deine Nachrichten laufen über das Internet, über das kostenlose Relais|Tus mensajes pasan por Internet, por el relé gratuito
, qui les garde 12 heures. Ils sont chiffrés avant de partir : le relais voit votre adresse IP, mais pas leur contenu. Seul ce que vous saisissez dans cet écran est envoyé, jamais les données du jeu.|, which keeps them for 12 hours. They are encrypted before they leave: the relay sees your IP address, but not their content. Only what you type on this screen is sent, never the game data.|, das sie 12 Stunden aufbewahrt. Sie werden vor dem Senden verschlüsselt: Das Relais sieht deine IP-Adresse, aber nicht den Inhalt. Nur was du hier eingibst, wird gesendet, nie die Spieldaten.|, que los guarda 12 horas. Se cifran antes de salir: el relé ve tu dirección IP, pero no su contenido. Solo se envía lo que escribes en esta pantalla, nunca los datos del juego.
Code|Code|Code|Código
Quitter l'équipe|Leave the crew|Team verlassen|Salir del equipo
Point de rendez-vous|Meeting point|Treffpunkt|Punto de encuentro
Aucun point de rendez-vous.|No meeting point.|Kein Treffpunkt.|Sin punto de encuentro.
Donner rendez-vous|Set a meeting point|Treffpunkt setzen|Fijar un punto de encuentro
Donner rendez-vous ici|Meet here|Hier treffen|Quedar aquí
Lieu, par exemple Lorville|Place, for example Lorville|Ort, zum Beispiel Lorville|Lugar, por ejemplo Lorville
Lieu du rendez-vous|Meeting place|Ort des Treffens|Lugar del encuentro
Précision, par exemple : hangar 4|Detail, for example: hangar 4|Hinweis, zum Beispiel: Hangar 4|Detalle, por ejemplo: hangar 4
Précision|Detail|Hinweis|Detalle
Envoyer|Send|Senden|Enviar
Demander de l'aide|Ask for help|Hilfe anfordern|Pedir ayuda
Où êtes-vous ?|Where are you?|Wo bist du?|¿Dónde estás?
Précision, par exemple : blessé, sans vaisseau|Detail, for example: injured, no ship|Hinweis, zum Beispiel: verletzt, kein Schiff|Detalle, por ejemplo: herido, sin nave
Fiche d'opération|Operation sheet|Einsatzplan|Hoja de operación
Nom de l'opération|Operation name|Name des Einsatzes|Nombre de la operación
À vérifier avant le départ|To check before leaving|Vor dem Abflug prüfen|Comprobar antes de salir
Ajouter|Add|Hinzufügen|Añadir
Commencer avec une liste type|Start with a standard list|Mit Standardliste beginnen|Empezar con una lista tipo
Carburant hydrogène et quantum pleins|Hydrogen and quantum fuel full|Wasserstoff und Quantumtreibstoff voll|Hidrógeno y combustible cuántico llenos
Munitions et missiles|Ammunition and missiles|Munition und Raketen|Munición y misiles
Matériel médical|Medical supplies|Medizinische Ausrüstung|Material médico
Casques et oxygène|Helmets and oxygen|Helme und Sauerstoff|Cascos y oxígeno
Point de réapparition réglé|Respawn point set|Respawnpunkt gesetzt|Punto de reaparición fijado
Départ synchronisé|Synchronised departure|Gemeinsamer Abflug|Salida sincronizada
Annuler le départ|Cancel the departure|Abflug abbrechen|Cancelar la salida
Le même compte à rebours chez tout le monde, à une ou deux secondes près. Chacun lance son saut lui-même.|The same countdown for everyone, to within a second or two. Everyone starts their own jump.|Derselbe Countdown für alle, auf ein bis zwei Sekunden genau. Jeder startet seinen Sprung selbst.|La misma cuenta atrás para todos, con uno o dos segundos de margen. Cada uno inicia su salto.
Coéquipiers|Crewmates|Teammitglieder|Compañeros
Votre rôle|Your role|Deine Rolle|Tu rol
Me déclarer prêt|Mark me as ready|Als bereit melden|Marcarme como listo
Je suis prêt|I am ready|Ich bin bereit|Estoy listo
Pas prêt|Not ready|Nicht bereit|No listo
{0} prêts sur {1}|{0} of {1} ready|{0} von {1} bereit|{0} de {1} listos
{0} faits sur {1}|{0} of {1} done|{0} von {1} erledigt|{0} de {1} hechos
vous|you|du|tú
Sans rôle|No role|Ohne Rolle|Sin rol
Tireur|Gunner|Schütze|Artillero
Soigneur|Medic|Sanitäter|Médico
Ingénieur|Engineer|Techniker|Ingeniero
Mineur|Miner|Bergbau|Minero
Transporteur|Hauler|Frachter|Transportista
Infanterie|Infantry|Infanterie|Infantería
Éclaireur|Scout|Späher|Explorador
Partage du butin|Loot sharing|Beute teilen|Reparto del botín
Gain total|Total earnings|Gesamtgewinn|Ganancia total
Frais|Costs|Kosten|Gastos
Nombre de joueurs|Number of players|Anzahl der Spieler|Número de jugadores
Montrer à l'équipe|Show to the crew|Dem Team zeigen|Mostrar al equipo
À partager|To share|Zu teilen|A repartir
Perte à répartir|Loss to split|Zu teilender Verlust|Pérdida a repartir
Part de chacun|Share per player|Anteil pro Spieler|Parte de cada uno
Reste|Remainder|Rest|Resto
Remboursez d'abord les frais à ceux qui les ont payés.|First pay the costs back to whoever covered them.|Erstatte zuerst die Kosten an die, die sie bezahlt haben.|Primero devuelve los gastos a quien los pagó.
Équipe reliée|Crew connected|Team verbunden|Equipo conectado
Proposé par|Suggested by|Vorgeschlagen von|Propuesto por
demande de l'aide|asks for help|braucht Hilfe|pide ayuda
demande de l'aide :|asks for help:|braucht Hilfe:|pide ayuda:
{0} demande de l'aide|{0} asks for help|{0} braucht Hilfe|{0} pide ayuda
En route :|On the way:|Unterwegs:|En camino:
Secourir|Rescue|Zu Hilfe kommen|Socorrer
Ignorer|Ignore|Ignorieren|Ignorar
Je ne viens plus|I am no longer coming|Ich komme doch nicht|Ya no voy
Je suis tiré d'affaire|I am safe now|Ich bin in Sicherheit|Ya estoy a salvo
Voir sur la carte|Show on the map|Auf der Karte zeigen|Ver en el mapa
Ouvrir la carte du jeu|Open the game map|Karte im Spiel öffnen|Abrir el mapa del juego
Ce lieu n'est pas sur la carte.|This place is not on the map.|Dieser Ort ist nicht auf der Karte.|Este lugar no está en el mapa.
Départ dans {0} secondes|Departure in {0} seconds|Abflug in {0} Sekunden|Salida en {0} segundos
Départ dans {0} s|Departure in {0} s|Abflug in {0} s|Salida en {0} s
Partez !|Go!|Los!|¡Ya!
Ce code n'est pas complet. Il compte 16 lettres et chiffres.|This code is not complete. It has 16 letters and digits.|Dieser Code ist unvollständig. Er hat 16 Buchstaben und Ziffern.|Este código no está completo. Tiene 16 letras y cifras.
Le relais limite les envois pour le moment. Réessayez dans quelques minutes.|The relay is limiting messages for now. Try again in a few minutes.|Das Relais begrenzt gerade die Nachrichten. Versuche es in ein paar Minuten erneut.|El relé limita los envíos por ahora. Inténtalo en unos minutos.
Le relais a refusé le message.|The relay refused the message.|Das Relais hat die Nachricht abgelehnt.|El relé ha rechazado el mensaje.
Le relais ne répond pas. Vérifiez votre connexion Internet.|The relay is not responding. Check your Internet connection.|Das Relais antwortet nicht. Prüfe deine Internetverbindung.|El relé no responde. Comprueba tu conexión a Internet.
La liste est pleine.|The list is full.|Die Liste ist voll.|La lista está llena.
Vérifiez ce que vous avez saisi.|Check what you typed.|Prüfe deine Eingabe.|Comprueba lo que has escrito.
Faites-le depuis le PC.|Do it from the PC.|Mach das am PC.|Hazlo desde el PC.
Vous n'êtes dans aucune équipe.|You are not in a crew.|Du bist in keinem Team.|No estás en ningún equipo.
Action refusée|Action refused|Aktion abgelehnt|Acción rechazada
Choisissez d'abord le nom que verront vos coéquipiers.|First choose the name your crewmates will see.|Wähle zuerst den Namen, den dein Team sieht.|Elige primero el nombre que verá tu equipo.
Cliquez à nouveau pour quitter l'équipe.|Click again to leave the crew.|Klicke erneut, um das Team zu verlassen.|Haz clic otra vez para salir del equipo.
Commerce|Trading|Handel|Comercio
Télécharger les prix|Download the prices|Preise herunterladen|Descargar los precios
Actualiser les prix|Update the prices|Preise aktualisieren|Actualizar los precios
Téléchargez les prix relevés par la communauté UEX pour trouver où acheter, où vendre et les meilleurs trajets.|Download the prices recorded by the UEX community to find where to buy, where to sell and the best routes.|Lade die von der UEX-Community erfassten Preise, um Kauf- und Verkaufsorte und die besten Routen zu finden.|Descarga los precios registrados por la comunidad UEX para saber dónde comprar, dónde vender y las mejores rutas.
Prix téléchargés {0}|Prices downloaded {0}|Preise geladen {0}|Precios descargados {0}
il y a moins d'une heure|less than an hour ago|vor weniger als einer Stunde|hace menos de una hora
il y a {0} h|{0} h ago|vor {0} h|hace {0} h
il y a {0} jours|{0} days ago|vor {0} Tagen|hace {0} días
il y a {0} s|{0} s ago|vor {0} s|hace {0} s
il y a {0} min|{0} min ago|vor {0} min|hace {0} min
UEX ne répond pas. Réessayez plus tard.|UEX is not responding. Try again later.|UEX antwortet nicht. Versuche es später erneut.|UEX no responde. Inténtalo más tarde.
Soute (SCU)|Cargo hold (SCU)|Frachtraum (SCU)|Bodega (SCU)
Budget (aUEC)|Budget (aUEC)|Budget (aUEC)|Presupuesto (aUEC)
Sans limite|No limit|Ohne Limit|Sin límite
Départ dans|Starting in|Start in|Salida desde
Rester dans le même système|Stay in the same system|Im selben System bleiben|Quedarse en el mismo sistema
Meilleurs trajets|Best routes|Beste Routen|Mejores rutas
Aucun trajet rentable avec ces réglages.|No profitable route with these settings.|Keine lohnende Route mit diesen Einstellungen.|Ninguna ruta rentable con estos ajustes.
Acheter|Buy|Kaufen|Comprar
Vendre|Sell|Verkaufen|Vender
Stock relevé : {0} SCU|Recorded stock: {0} SCU|Erfasster Bestand: {0} SCU|Existencias registradas: {0} SCU
Stock inconnu|Unknown stock|Bestand unbekannt|Existencias desconocidas
Chercher un produit|Search for a commodity|Ware suchen|Buscar un producto
Où vendre|Where to sell|Wo verkaufen|Dónde vender
Où acheter|Where to buy|Wo kaufen|Dónde comprar
Aucun relevé.|No record.|Keine Einträge.|Sin registros.
Prix :|Prices:|Preise:|Precios:
, relevés par des joueurs, donc indicatifs. La liste entière est téléchargée quand vous cliquez : UEX ne sait ni où vous êtes, ni ce que vous cherchez.|, recorded by players, so only a guide. The whole list is downloaded when you click: UEX knows neither where you are nor what you are looking for.|, von Spielern erfasst, daher nur Richtwerte. Beim Klick wird die ganze Liste geladen: UEX weiß weder, wo du bist, noch was du suchst.|, registrados por jugadores, así que son orientativos. Al hacer clic se descarga la lista entera: UEX no sabe dónde estás ni qué buscas.
Affichage pour OBS|OBS overlay|OBS-Anzeige|Vista para OBS
Montrez votre vitesse, vos boucliers et votre coque pendant un direct. Dans OBS, ajoutez une source Navigateur de 900 × 160 avec cette adresse :|Show your speed, shields and hull while streaming. In OBS, add a 900 × 160 Browser source with this address:|Zeige Geschwindigkeit, Schilde und Hülle im Stream. Füge in OBS eine Browserquelle mit 900 × 160 und dieser Adresse hinzu:|Muestra tu velocidad, escudos y casco en directo. En OBS, añade una fuente Navegador de 900 × 160 con esta dirección:
Votre pseudo, votre solde et votre lieu n'y apparaissent jamais. OBS doit tourner sur ce PC.|Your handle, balance and location never appear there. OBS must run on this PC.|Dein Handle, Guthaben und Ort erscheinen dort nie. OBS muss auf diesem PC laufen.|Tu alias, tu saldo y tu ubicación nunca aparecen. OBS debe ejecutarse en este PC.
Ou scannez ce QR code : il remplace l'adresse et le code.|Or scan this QR code: it replaces the address and the code.|Oder scanne diesen QR-Code: Er ersetzt Adresse und Code.|O escanea este código QR: sustituye a la dirección y al código.
QR code|QR code|QR-Code|Código QR
Garder cet accès et ces appareils au prochain démarrage de la console|Keep this access and these devices the next time the console starts|Diesen Zugang und diese Geräte beim nächsten Start der Konsole behalten|Conservar este acceso y estos dispositivos la próxima vez que arranque la consola
Aucun appareil n'a encore atteint ce PC. Vérifiez l'adresse, et que l'appareil est sur le même réseau.|No device has reached this PC yet. Check the address, and that the device is on the same network.|Noch kein Gerät hat diesen PC erreicht. Prüfe die Adresse und ob das Gerät im selben Netzwerk ist.|Ningún dispositivo ha llegado aún a este PC. Comprueba la dirección y que el dispositivo esté en la misma red.
Un appareil a ouvert la page {0}. Il attend le code.|A device opened the page {0}. It is waiting for the code.|Ein Gerät hat die Seite {0} geöffnet. Es wartet auf den Code.|Un dispositivo abrió la página {0}. Espera el código.
Un code faux a été entré {0}.|A wrong code was entered {0}.|Ein falscher Code wurde {0} eingegeben.|Se introdujo un código incorrecto {0}.
Un code expiré ou déjà utilisé a été entré {0}.|An expired or already used code was entered {0}.|Ein abgelaufener oder schon benutzter Code wurde {0} eingegeben.|Se introdujo un código caducado o ya usado {0}.
Cinq appareils sont déjà reliés. Coupez l'accès, puis rouvrez-le.|Five devices are already connected. Close the access, then open it again.|Fünf Geräte sind schon verbunden. Schließe den Zugang und öffne ihn erneut.|Ya hay cinco dispositivos conectados. Cierra el acceso y vuelve a abrirlo.
Appareil relié {0}.|Device connected {0}.|Gerät {0} verbunden.|Dispositivo conectado {0}.
Ce code a expiré ou a déjà servi. Cliquez sur « Nouveau code » sur le PC.|This code has expired or was already used. Click “New code” on the PC.|Dieser Code ist abgelaufen oder wurde schon benutzt. Klicke am PC auf „Neuer Code“.|Este código ha caducado o ya se ha usado. Haz clic en «Nuevo código» en el PC.
Cinq appareils sont déjà reliés. Coupez l'accès sur le PC, puis rouvrez-le.|Five devices are already connected. Close the access on the PC, then open it again.|Fünf Geräte sind schon verbunden. Schließe den Zugang am PC und öffne ihn erneut.|Ya hay cinco dispositivos conectados. Cierra el acceso en el PC y vuelve a abrirlo.
Ce code est faux. Vérifiez-le sur le PC.|This code is wrong. Check it on the PC.|Dieser Code ist falsch. Prüfe ihn am PC.|Este código es incorrecto. Compruébalo en el PC.
Un appareil a atteint ce PC {0}, sans ouvrir la page.|A device reached this PC {0}, without opening the page.|Ein Gerät hat diesen PC {0} erreicht, ohne die Seite zu öffnen.|Un dispositivo llegó a este PC {0}, sin abrir la página.
L'appareil a essayé en https. Tapez l'adresse en entier, avec http:// au début.|The device tried https. Type the full address, starting with http://.|Das Gerät hat https versucht. Gib die ganze Adresse ein, mit http:// am Anfang.|El dispositivo probó con https. Escribe la dirección completa, empezando por http://.
Liaison perdue|Connection lost|Verbindung verloren|Conexión perdida
Aux commandes|At the controls|Am Steuer|A los mandos
Vision nocturne activée. Elle ne se voit qu'à travers la verrière, depuis le cockpit.|Night vision on. It only shows through the canopy, from the cockpit.|Nachtsicht an. Sie ist nur durch die Kanzel zu sehen, aus dem Cockpit.|Visión nocturna activada. Solo se ve a través de la cubierta, desde la cabina.
Au volant|Driving|Am Lenkrad|Al volante
Le jeu n'envoie ni vitesse, ni carburant, ni état pour ce véhicule.|The game sends no speed, fuel or condition for this vehicle.|Das Spiel sendet für dieses Fahrzeug weder Tempo, Treibstoff noch Zustand.|El juego no envía velocidad, combustible ni estado para este vehículo.
Trajets|Routes|Routen|Rutas
Vue|View|Ansicht|Vista
Téléchargez les prix relevés par la communauté UEX pour trouver où acheter, où vendre, où miner et où raffiner.|Download the prices reported by the UEX community to find where to buy, sell, mine and refine.|Laden Sie die Preise der UEX-Community herunter, um zu sehen, wo Sie kaufen, verkaufen, abbauen und raffinieren können.|Descargue los precios de la comunidad UEX para saber dónde comprar, vender, minar y refinar.
Actualisez les prix pour recevoir aussi les données de minage.|Refresh the prices to get the mining data as well.|Aktualisieren Sie die Preise, um auch die Bergbaudaten zu erhalten.|Actualice los precios para recibir también los datos de minería.
Minerais, vente et raffinage|Ores, selling and refining|Erze, Verkauf und Raffinerie|Minerales, venta y refinado
Reconnaître un gisement|Identify a deposit|Vorkommen erkennen|Identificar un yacimiento
Signature lue sur le radar|Signature shown on the radar|Signatur auf dem Radar|Firma leída en el radar
Que miner ici|What to mine here|Was es hier abzubauen gibt|Qué minar aquí
Choisir un lieu|Choose a location|Ort wählen|Elegir un lugar
Vous y êtes.|You are here.|Sie sind hier.|Está aquí.
Part de chaque minerai parmi les gisements du même type.|Share of each ore among deposits of the same type.|Anteil jedes Erzes an den Vorkommen derselben Art.|Proporción de cada mineral entre los yacimientos del mismo tipo.
Commande de raffinage|Refinery order|Raffinerieauftrag|Pedido de refinado
Minerai ou note|Ore or note|Erz oder Notiz|Mineral o nota
Raffinerie|Refinery|Raffinerie|Refinería
Heures|Hours|Stunden|Horas
Minutes|Minutes|Minuten|Minutos
Lancer la minuterie|Start the timer|Timer starten|Iniciar el temporizador
Méthodes de raffinage|Refining methods|Raffinerieverfahren|Métodos de refinado
Méthode|Method|Verfahren|Método
Rendement|Yield|Ausbeute|Rendimiento
Coût|Cost|Kosten|Coste
Minerai|Ore|Erz|Mineral
Système|System|System|Sistema
Choisir un minerai|Choose an ore|Erz wählen|Elegir un mineral
Signatures et gisements : fichiers du jeu, extraits par le|Signatures and deposits: game files, extracted by the|Signaturen und Vorkommen: Spieldateien, extrahiert vom|Firmas y yacimientos: archivos del juego, extraídos por la
wiki Star Citizen|Star Citizen Wiki|Star Citizen Wiki|wiki de Star Citizen
. La console ne lit pas votre scanner : c'est vous qui tapez le nombre.|. The console does not read your scanner: you type the number yourself.|. Die Konsole liest Ihren Scanner nicht: Sie tippen die Zahl selbst ein.|. La consola no lee su escáner: usted escribe el número.
Au vaisseau|By ship|Mit dem Schiff|Con nave
Au vaisseau, sur Nyx I|By ship, on Nyx I|Mit dem Schiff, auf Nyx I|Con nave, en Nyx I
Avec aussi|Also with|Außerdem mit|También con
Dans la même roche :|In the same rock:|Im selben Felsen:|En la misma roca:
En petite quantité dans les roches de :|In small amounts in rocks of:|In kleinen Mengen in Felsen mit:|En pequeña cantidad en rocas de:
Au ROC|With a ROC|Mit dem ROC|Con el ROC
À la main|By hand|Von Hand|A mano
Commun|Common|Gewöhnlich|Común
Peu commun|Uncommon|Ungewöhnlich|Poco común
Épique|Epic|Episch|Épico
Légendaire|Legendary|Legendär|Legendario
Voir où vendre et raffiner|See where to sell and refine|Verkaufs- und Raffinerieorte anzeigen|Ver dónde vender y refinar
Aucun minerai ne correspond. Vérifiez le nombre, ou visez un seul groupe de roches.|No ore matches. Check the number, or aim at a single group of rocks.|Kein Erz passt. Prüfen Sie die Zahl oder zielen Sie auf eine einzelne Felsgruppe.|Ningún mineral coincide. Compruebe el número o apunte a un solo grupo de rocas.
Vendre, prix par SCU|Sell, price per SCU|Verkaufen, Preis pro SCU|Vender, precio por SCU
Vendre brut, prix par SCU|Sell raw, price per SCU|Roh verkaufen, Preis pro SCU|Vender en bruto, precio por SCU
Raffiner, bonus de rendement|Refine, yield bonus|Raffinieren, Ausbeutebonus|Refinar, bonificación de rendimiento
Vendre raffiné, prix par SCU|Sell refined, price per SCU|Raffiniert verkaufen, Preis pro SCU|Vender refinado, precio por SCU
Présent aussi dans des grottes.|Also found in caves.|Auch in Höhlen zu finden.|También se encuentra en cuevas.
Indiquez la durée affichée par la raffinerie.|Enter the time shown by the refinery.|Geben Sie die von der Raffinerie angezeigte Dauer ein.|Indique el tiempo que muestra la refinería.
Minuterie lancée. Elle est dans le Pupitre et sonnera à la fin.|Timer started. It is on the control desk and will alert you when it ends.|Timer gestartet. Er steht im Bedienpult und meldet sich am Ende.|Temporizador iniciado. Está en los mandos y avisará al terminar.
Plans|Blueprints|Baupläne|Planos
Télécharger les plans|Download the blueprints|Baupläne herunterladen|Descargar los planos
Actualiser les plans|Update the blueprints|Baupläne aktualisieren|Actualizar los planos
Téléchargez la liste des plans de fabrication pour voir les matières nécessaires et les missions qui les donnent.|Download the list of crafting blueprints to see the materials needed and the missions that give them.|Laden Sie die Liste der Baupläne herunter, um die nötigen Materialien und die Missionen zu sehen, die sie vergeben.|Descargue la lista de planos de fabricación para ver los materiales necesarios y las misiones que los dan.
Chercher un plan|Search for a blueprint|Bauplan suchen|Buscar un plano
Matière|Material|Material|Material
Possession|Owned|Besitz|Posesión
Tous les plans|All blueprints|Alle Baupläne|Todos los planos
Ceux que j'ai|The ones I have|Die ich habe|Los que tengo
Ceux qui me manquent|The ones I am missing|Die mir fehlen|Los que me faltan
Manquants, donnés en mission|Missing, given by missions|Fehlende aus Missionen|Los que faltan y dan las misiones
À fabriquer|To craft|Herzustellen|Por fabricar
Les nouveaux plans se cochent seuls quand le jeu les annonce. Le jeu ne transmet pas ceux que vous aviez déjà : cochez-les une fois. Votre liste reste sur ce PC.|New blueprints are ticked automatically when the game announces them. The game does not send the ones you already had: tick them once. Your list stays on this PC.|Neue Baupläne werden automatisch markiert, wenn das Spiel sie meldet. Bereits vorhandene überträgt das Spiel nicht: Markieren Sie sie einmal. Ihre Liste bleibt auf diesem PC.|Los planos nuevos se marcan solos cuando el juego los anuncia. El juego no transmite los que ya tenía: márquelos una vez. Su lista se queda en este PC.
Plans et missions : fichiers du jeu, extraits par le|Blueprints and missions: game files, extracted by the|Baupläne und Missionen: Spieldateien, extrahiert vom|Planos y misiones: archivos del juego, extraídos por la
. Une mission peut donner un plan de sa liste, sans garantie. Les distances vont de votre dernier lieu connu au lieu le plus proche où la mission peut se dérouler.|. A mission can give a blueprint from its list, with no guarantee. Distances go from your last known place to the nearest place where the mission can happen.|. Eine Mission kann einen Bauplan aus ihrer Liste geben, ohne Garantie. Die Entfernungen gelten von deinem letzten bekannten Ort bis zum nächsten möglichen Ort der Mission.|. Una misión puede dar un plano de su lista, sin garantía. Las distancias van de tu último lugar conocido al lugar más cercano donde puede desarrollarse la misión.
Armures et vêtements|Armour and clothing|Rüstung und Kleidung|Armaduras y ropa
Armes personnelles|Personal weapons|Handwaffen|Armas personales
Chargeurs et accessoires|Magazines and attachments|Magazine und Aufsätze|Cargadores y accesorios
Armes de vaisseau|Ship weapons|Schiffswaffen|Armas de nave
Composants de vaisseau|Ship components|Schiffskomponenten|Componentes de nave
Minage et récupération|Mining and salvage|Bergbau und Bergung|Minería y salvamento
Divers|Other|Sonstiges|Otros
La liste des plans ne répond pas. Réessayez plus tard.|The blueprint list is not responding. Try again later.|Die Bauplanliste antwortet nicht. Versuchen Sie es später erneut.|La lista de planos no responde. Inténtelo más tarde.
Voir où le trouver|See where to find it|Fundort anzeigen|Ver dónde encontrarlo
ou|or|oder|o
Je l'ai|I have it|Habe ich|Lo tengo
Prévu|Planned|Geplant|Previsto
{0} missions peuvent le donner|{0} missions can give it|{0} Missionen können ihn geben|{0} misiones pueden darlo
1 mission peut le donner|1 mission can give it|1 Mission kann ihn geben|1 misión puede darlo
Aucune mission connue ne le donne.|No known mission gives it.|Keine bekannte Mission vergibt ihn.|Ninguna misión conocida lo da.
Aucun plan ne correspond.|No blueprint matches.|Kein Bauplan passt.|Ningún plano coincide.
{0} plans|{0} blueprints|{0} Baupläne|{0} planos
1 plan|1 blueprint|1 Bauplan|1 plano
{0} plans à vous sur {1}|You own {0} of {1} blueprints|Sie besitzen {0} von {1} Bauplänen|Tiene {0} de {1} planos
Toutes les matières|All materials|Alle Materialien|Todos los materiales
Plan à obtenir|Blueprint still needed|Bauplan fehlt noch|Falta el plano
Un de moins|One less|Einer weniger|Uno menos
Un de plus|One more|Einer mehr|Uno más
Matières à réunir|Materials to gather|Benötigte Materialien|Materiales por reunir
Temps de fabrication :|Crafting time:|Herstellungszeit:|Tiempo de fabricación:
Cliquez sur « À fabriquer » : la console additionne les matières nécessaires.|Click "To craft": the console adds up the materials needed.|Klicken Sie auf „Herzustellen“: Die Konsole addiert die nötigen Materialien.|Haga clic en «Por fabricar»: la consola suma los materiales necesarios.
Plans reçus à cocher vous-même|Received blueprints to tick yourself|Erhaltene Baupläne zum Selbstmarkieren|Planos recibidos que debe marcar usted
Le jeu a annoncé ces plans, mais leur nom ne correspond pas à un seul plan de la liste.|The game announced these blueprints, but their name does not match exactly one in the list.|Das Spiel hat diese Baupläne gemeldet, aber der Name passt nicht eindeutig zu einem Eintrag der Liste.|El juego anunció estos planos, pero su nombre no corresponde a un único plano de la lista.
C'est fait|Done|Erledigt|Hecho
Plan reçu : {0}|Blueprint received: {0}|Bauplan erhalten: {0}|Plano recibido: {0}
Le jeu se tait|Game is silent|Spiel sendet nichts|El juego no envía nada
Le jeu n'envoie plus rien : cet écran est figé. Dans les options du jeu, mettez Game Telemetry sur Non puis sur Oui. Sinon, relancez le jeu.|The game has stopped sending data: this screen is frozen. In the game options, set Game Telemetry to No, then Yes. Otherwise, restart the game.|Das Spiel sendet nichts mehr: Diese Anzeige ist eingefroren. Stellen Sie Game Telemetry in den Spieloptionen auf Nein und dann auf Ja. Andernfalls starten Sie das Spiel neu.|El juego ya no envía nada: esta pantalla está congelada. En las opciones del juego, ponga Game Telemetry en No y luego en Sí. Si no, reinicie el juego.
Le jeu accepte la liaison, mais n'envoie plus de données. Dans ses options, mettez Game Telemetry sur Non puis sur Oui. Si cela ne suffit pas, relancez le jeu.|The game accepts the connection but no longer sends data. In its options, set Game Telemetry to No, then Yes. If that is not enough, restart the game.|Das Spiel nimmt die Verbindung an, sendet aber keine Daten mehr. Stellen Sie Game Telemetry in den Spieloptionen auf Nein und dann auf Ja. Hilft das nicht, starten Sie das Spiel neu.|El juego acepta la conexión, pero ya no envía datos. En sus opciones, ponga Game Telemetry en No y luego en Sí. Si no basta, reinicie el juego.
Régler les alertes|Set up alerts|Warnungen einstellen|Ajustar las alertas
Alertes|Alerts|Warnungen|Alertas
Voix|Voice|Stimme|Voz
Son|Sound|Ton|Sonido
Son et voix|Sound and voice|Ton und Stimme|Sonido y voz
Écran seulement|Screen only|Nur Anzeige|Solo en pantalla
Ne pas prévenir|Do not alert|Nicht warnen|No avisar
Volume|Volume|Lautstärke|Volumen
Répéter les alertes graves|Repeat serious alerts|Ernste Warnungen wiederholen|Repetir las alertas graves
Jamais|Never|Nie|Nunca
Toutes les 10 s|Every 10 s|Alle 10 s|Cada 10 s
Toutes les 30 s|Every 30 s|Alle 30 s|Cada 30 s
Toutes les minutes|Every minute|Jede Minute|Cada minuto
Changer toutes les alertes|Change all alerts|Alle Warnungen ändern|Cambiar todas las alertas
Alertes graves|Serious alerts|Ernste Warnungen|Alertas graves
Alertes simples|Simple alerts|Einfache Warnungen|Alertas simples
Avis|Notices|Hinweise|Avisos
Comment prévenir|How to alert|Art der Warnung|Cómo avisar
Niveau|Level|Schwelle|Nivel
Essayer|Try|Testen|Probar
sous|below|unter|por debajo de
à|at|bei|a
Cette alerte est coupée.|This alert is off.|Diese Warnung ist aus.|Esta alerta está desactivada.
La voix est coupée. Activez-la dans cette fenêtre.|Voice is off. Turn it on in this window.|Die Stimme ist aus. Schalten Sie sie in diesem Fenster ein.|La voz está desactivada. Actívela en esta ventana.
L'oxygène et l'hydrogène alertent aussi quand la console estime qu'il en reste pour peu de temps. Le navigateur n'autorise le son qu'après un premier appui dans la page. Ce réglage est gardé sur cet appareil.|Oxygen and hydrogen also alert when the console estimates that little time is left. The browser only allows sound after a first tap in the page. This setting is kept on this device.|Sauerstoff und Wasserstoff warnen auch, wenn die Konsole nur noch wenig Restzeit schätzt. Der Browser erlaubt Ton erst nach einem ersten Tippen auf der Seite. Diese Einstellung bleibt auf diesem Gerät.|El oxígeno y el hidrógeno también avisan cuando la consola calcula que queda poco tiempo. El navegador solo permite el sonido tras un primer toque en la página. Este ajuste se guarda en este dispositivo.
Vaisseaux|Ships|Schiffe|Naves
À bord|On board|An Bord|A bordo
Sauts|Jumps|Sprünge|Saltos
Perdus|Lost|Verloren|Perdidas
Dernière fois|Last time|Zuletzt|Última vez
Vaisseau détruit dans une collision|Ship destroyed in a collision|Schiff bei einer Kollision zerstört|Nave destruida en una colisión
Vaisseau détruit par son autodestruction|Ship destroyed by its self-destruct|Schiff durch Selbstzerstörung zerstört|Nave destruida por su autodestrucción
Vaisseau détruit|Ship destroyed|Schiff zerstört|Nave destruida
Le responsable n'est pas un joueur|Not caused by a player|Nicht von einem Spieler verursacht|No lo causó un jugador
Un autre joueur est en cause|Another player was involved|Ein anderer Spieler war beteiligt|Otro jugador estuvo implicado
Plus d'oxygène|Out of oxygen|Kein Sauerstoff mehr|Sin oxígeno
Corps trop froid|Body too cold|Körper zu kalt|Cuerpo demasiado frío
Corps trop chaud|Body too hot|Körper zu heiß|Cuerpo demasiado caliente
Mort soudaine, la santé était encore bonne|Sudden death, health was still good|Plötzlicher Tod, die Gesundheit war noch gut|Muerte repentina, la salud aún era buena
Blessures, la santé était déjà basse|Injuries, health was already low|Verletzungen, die Gesundheit war schon niedrig|Heridas, la salud ya era baja
À terre {0} avant la fin|Down {0} before the end|{0} vor dem Ende am Boden|En el suelo {0} antes del final
Dans le vide|In open space|Im freien All|En el vacío
La console ne suivait pas le jeu à ce moment : ceci vient du journal du jeu.|The console was not following the game at that time: this comes from the game log.|Die Konsole war da nicht mit dem Spiel verbunden: Dies stammt aus dem Spielprotokoll.|La consola no seguía el juego en ese momento: esto viene del registro del juego.
Aucune mort notée. La prochaine s'inscrira ici, avec la minute qui l'a précédée.|No deaths recorded. The next one will appear here, with the minute before it.|Keine Tode notiert. Der nächste erscheint hier, mit der Minute davor.|Ninguna muerte anotada. La próxima aparecerá aquí, con el minuto anterior.
Le jeu ne donne pas la cause d'une mort : la console la déduit de la dernière minute.|The game does not give the cause of a death: the console works it out from the last minute.|Das Spiel nennt die Todesursache nicht: Die Konsole leitet sie aus der letzten Minute ab.|El juego no da la causa de una muerte: la consola la deduce del último minuto.
Montez à bord d'un vaisseau : le temps que vous y passez se comptera ici.|Board a ship: the time you spend on it will be counted here.|Steigen Sie in ein Schiff: Die Zeit an Bord wird hier gezählt.|Suba a una nave: el tiempo que pase en ella se contará aquí.
Le temps se compte quand la console est reliée au jeu. Les pertes viennent du journal du jeu.|Time is counted while the console is linked to the game. Losses come from the game log.|Die Zeit zählt, solange die Konsole mit dem Spiel verbunden ist. Verluste stammen aus dem Spielprotokoll.|El tiempo se cuenta mientras la consola está conectada al juego. Las pérdidas vienen del registro del juego.
Effacer cet historique|Clear this history|Diesen Verlauf löschen|Borrar este historial
Confirmer : morts et vaisseaux ?|Confirm: deaths and ships?|Bestätigen: Tode und Schiffe?|¿Confirmar: muertes y naves?
Achats|Shopping|Einkauf|Compras
Télécharger les articles|Download items|Artikel herunterladen|Descargar artículos
Actualiser les articles|Update items|Artikel aktualisieren|Actualizar artículos
Téléchargez les articles relevés par la communauté UEX pour savoir où acheter vaisseaux, armes, armures et composants.|Download the items recorded by the UEX community to find where to buy ships, weapons, armour and components.|Laden Sie die von der UEX-Community erfassten Artikel herunter, um zu sehen, wo es Schiffe, Waffen, Rüstungen und Komponenten gibt.|Descargue los artículos registrados por la comunidad UEX para saber dónde comprar naves, armas, armaduras y componentes.
Chercher un article|Search for an item|Artikel suchen|Buscar un artículo
Rayon|Department|Abteilung|Sección
Tous les rayons|All departments|Alle Abteilungen|Todas las secciones
Celui où je suis|The one I am in|Das, in dem ich bin|En el que estoy
Trier par|Sort by|Sortieren nach|Ordenar por
Prix croissant|Lowest price first|Preis aufsteigend|Precio ascendente
Prix décroissant|Highest price first|Preis absteigend|Precio descendente
Dans mes moyens|Within my budget|Kann ich mir leisten|A mi alcance
Le lieu le moins cher est affiché en premier. Un prix ancien a pu changer, et un magasin peut être en rupture. Pour une location, vérifiez la durée sur place.|The cheapest place is shown first. An old price may have changed, and a shop may be out of stock. For a rental, check the duration on site.|Der günstigste Ort steht zuerst. Ein alter Preis kann sich geändert haben, und ein Laden kann ausverkauft sein. Prüfen Sie bei einer Miete die Dauer vor Ort.|El lugar más barato aparece primero. Un precio antiguo puede haber cambiado y una tienda puede estar sin existencias. Para un alquiler, compruebe la duración en el lugar.
Vaisseaux et véhicules|Ships and vehicles|Schiffe und Fahrzeuge|Naves y vehículos
Armures|Armour|Rüstungen|Armaduras
Soins, repas et boissons|Medicine, food and drinks|Medizin, Essen und Getränke|Medicina, comida y bebida
Vêtements|Clothing|Kleidung|Ropa
Arme|Weapon|Waffe|Arma
Accessoire ou chargeur|Attachment or magazine|Zubehör oder Magazin|Accesorio o cargador
Torse|Torso|Torso|Torso
Canon|Gun|Geschütz|Cañón
Râtelier à missiles|Missile rack|Raketenhalterung|Soporte de misiles
Bombe|Bomb|Bombe|Bomba
Râtelier à bombes|Bomb rack|Bombenhalterung|Soporte de bombas
Bouclier|Shield|Schild|Escudo
Générateur|Power plant|Energiegenerator|Generador
Refroidisseur|Cooler|Kühler|Refrigerador
Module de saut|Jump module|Sprungmodul|Módulo de salto
Lame de vol|Flight blade|Flugmodul|Módulo de vuelo
Module|Module|Modul|Módulo
Collier d'amarrage|Docking collar|Andockkragen|Collar de acople
Réservoir externe|External tank|Außentank|Depósito externo
Laser de minage|Mining laser|Bergbaulaser|Láser de minería
Module de minage|Mining module|Bergbaumodul|Módulo de minería
Gadget de minage|Mining gadget|Bergbau-Gadget|Dispositivo de minería
Rayon racleur|Scraper beam|Schabestrahl|Rayo raspador
Rayon tracteur|Tractor beam|Traktorstrahl|Rayo tractor
Conteneur|Container|Behälter|Contenedor
Soin|Medicine|Medizin|Medicina
Repas|Food|Essen|Comida
Boisson|Drink|Getränk|Bebida
Chaussures|Footwear|Schuhe|Calzado
Gants|Gloves|Handschuhe|Guantes
Couvre-chef|Headwear|Kopfbedeckung|Gorro
Veste|Jacket|Jacke|Chaqueta
Pantalon|Trousers|Hose|Pantalón
Haut|Top|Oberteil|Camiseta
Véhicule|Vehicle|Fahrzeug|Vehículo
Équipage : {0}|Crew: {0}|Besatzung: {0}|Tripulación: {0}
Il vous manque {0}|You are short by {0}|Ihnen fehlen {0}|Le faltan {0}
Louer|Rent|Mieten|Alquilar
{0} autres lieux|{0} other places|{0} weitere Orte|{0} lugares más
1 autre lieu|1 other place|1 weiterer Ort|1 lugar más
Aucun article ne correspond.|No matching item.|Kein passender Artikel.|Ningún artículo coincide.
{0} articles|{0} items|{0} Artikel|{0} artículos
1 article|1 item|1 Artikel|1 artículo
Ranger l'écran|Arrange the screen|Anzeige anordnen|Ordenar la pantalla
Écran|Screen|Anzeige|Pantalla
Glissez un panneau par sa poignée, ou utilisez les flèches. Certains panneaux n'apparaissent que lorsqu'ils servent.|Drag a panel by its handle, or use the arrows. Some panels only appear when they are useful.|Ziehen Sie ein Feld am Griff oder nutzen Sie die Pfeile. Manche Felder erscheinen nur bei Bedarf.|Arrastre un panel por su asa o use las flechas. Algunos paneles solo aparecen cuando sirven.
Glisser|Drag|Ziehen|Arrastrar
Masquer|Hide|Ausblenden|Ocultar
Afficher|Show|Einblenden|Mostrar
À gauche|Left|Links|Izquierda
À droite|Right|Rechts|Derecha
En bas|Bottom|Unten|Abajo
Au centre|Centre|Mitte|Centro
Sur le côté|Side|Seite|Lateral
Position à pied|Position on foot|Position zu Fuß|Posición a pie
Position à bord|Position on board|Position an Bord|Posición a bordo
Mesures et commandes|Readings and commands|Messwerte und Befehle|Medidas y comandos
Journal et historique|Log and history|Flugbuch und Verlauf|Diario e historial
Me prévenir des nouvelles versions|Tell me about new versions|Über neue Versionen informieren|Avisarme de nuevas versiones
La version {0} est disponible, vous avez la {1}.|Version {0} is available, you have {1}.|Version {0} ist verfügbar, Sie haben {1}.|La versión {0} está disponible, usted tiene la {1}.
Voir et télécharger|View and download|Ansehen und herunterladen|Ver y descargar
Plus tard|Later|Später|Más tarde
Être prévenu des nouvelles versions ? La console demandera une fois par jour le dernier numéro à GitHub, sans rien envoyer de votre partie.|Be told about new versions? The console will ask GitHub for the latest number once a day, without sending anything about your game.|Über neue Versionen informieren? Die Konsole fragt GitHub einmal am Tag nach der neuesten Nummer, ohne etwas über Ihr Spiel zu senden.|¿Avisarle de nuevas versiones? La consola pedirá a GitHub el último número una vez al día, sin enviar nada de su partida.
Le jeu est ouvert. Fermez-le, puis réessayez.|The game is open. Close it, then try again.|Das Spiel läuft. Schließen Sie es und versuchen Sie es erneut.|El juego está abierto. Ciérrelo e inténtelo de nuevo.
Les réglages du jeu sont introuvables.|The game settings cannot be found.|Die Spieleinstellungen wurden nicht gefunden.|No se encuentran los ajustes del juego.
Les réglages du jeu ont un format inattendu : rien n'a été changé.|The game settings have an unexpected format: nothing was changed.|Die Spieleinstellungen haben ein unerwartetes Format: Nichts wurde geändert.|Los ajustes del juego tienen un formato inesperado: no se cambió nada.
Windows a refusé la modification : rien n'a été changé.|Windows refused the change: nothing was changed.|Windows hat die Änderung abgelehnt: Nichts wurde geändert.|Windows rechazó el cambio: no se cambió nada.
Rien n'a été changé.|Nothing was changed.|Nichts wurde geändert.|No se cambió nada.
C'est activé. Lancez le jeu, entrez dans l'univers, puis revenez ici.|It is on. Start the game, enter the universe, then come back here.|Es ist aktiviert. Starten Sie das Spiel, betreten Sie das Universum und kommen Sie dann zurück.|Está activado. Inicie el juego, entre en el universo y vuelva aquí.
Game Telemetry est coupée dans le jeu. Fermez-le pour que la console l'active, ou suivez les étapes ci-dessous.|Game Telemetry is off in the game. Close the game so the console can turn it on, or follow the steps below.|Game Telemetry ist im Spiel aus. Schließen Sie das Spiel, damit die Konsole es einschaltet, oder folgen Sie den Schritten unten.|Game Telemetry está desactivada en el juego. Ciérrelo para que la consola la active, o siga los pasos de abajo.
Game Telemetry est coupée dans le jeu. La console peut l'activer pour vous.|Game Telemetry is off in the game. The console can turn it on for you.|Game Telemetry ist im Spiel aus. Die Konsole kann es für Sie einschalten.|Game Telemetry está desactivada en el juego. La consola puede activarla por usted.
Game Telemetry est activée, mais le jeu n'a pas encore de phrase secrète. Suivez les étapes ci-dessous.|Game Telemetry is on, but the game has no passphrase yet. Follow the steps below.|Game Telemetry ist an, aber das Spiel hat noch keine Passphrase. Folgen Sie den Schritten unten.|Game Telemetry está activada, pero el juego aún no tiene frase secreta. Siga los pasos de abajo.
Game Telemetry est déjà activée dans le jeu.|Game Telemetry is already on in the game.|Game Telemetry ist im Spiel bereits an.|Game Telemetry ya está activada en el juego.
Game Telemetry est activée, mais les commandes sont coupées.|Game Telemetry is on, but commands are off.|Game Telemetry ist an, aber Befehle sind aus.|Game Telemetry está activada, pero los comandos están desactivados.
Autoriser aussi les commandes depuis la console|Also allow commands from the console|Auch Befehle von der Konsole erlauben|Permitir también comandos desde la consola
Activer les commandes|Turn on commands|Befehle einschalten|Activar los comandos
Activer pour moi|Turn it on for me|Für mich einschalten|Activar por mí
La console change seulement ces réglages dans le fichier du jeu, et garde d'abord une copie de l'ancien.|The console only changes these settings in the game file, and first keeps a copy of the old one.|Die Konsole ändert nur diese Einstellungen in der Spieldatei und sichert zuerst die alte.|La consola solo cambia estos ajustes en el archivo del juego y antes guarda una copia del anterior.
Utiliser la phrase du jeu|Use the game's passphrase|Passphrase des Spiels verwenden|Usar la frase del juego
La phrase du jeu est illisible. Collez-la à la main.|The game's passphrase cannot be read. Paste it yourself.|Die Passphrase des Spiels ist nicht lesbar. Fügen Sie sie selbst ein.|No se puede leer la frase del juego. Péguela a mano.
Vérifier à nouveau|Check again|Erneut prüfen|Comprobar de nuevo
En tourelle|In a turret|Im Geschützturm|En torreta
Coupés|Off|Aus|Apagados
Armes prêtes|Weapons ready|Waffen bereit|Armas listas
Mode du vaisseau|Ship mode|Schiffsmodus|Modo de la nave
Viseur en retard|Lag pip|Nachlaufendes Visier|Mira retrasada
Lignes de précision|Precision lines|Präzisionslinien|Líneas de precisión
Viseur unique|Single pip|Einzelnes Visier|Mira única
Viseurs estompés|Fading pips|Ausblendende Visiere|Miras atenuadas
Viseurs agrandis|Magnified pips|Vergrößerte Visiere|Miras ampliadas
Tourelle à distance 1|Remote turret 1|Fernturm 1|Torreta remota 1
Tourelle à distance 2|Remote turret 2|Fernturm 2|Torreta remota 2
Tourelle à distance 3|Remote turret 3|Fernturm 3|Torreta remota 3
{0} : le jeu n'a rien changé, car le vaisseau est sans doute en navigation. Réessayez en mode SCM.|{0}: the game changed nothing, probably because the ship is in navigation mode. Try again in SCM mode.|{0}: Das Spiel hat nichts geändert, wahrscheinlich weil das Schiff im Navigationsmodus ist. Versuchen Sie es im SCM-Modus erneut.|{0}: el juego no cambió nada, probablemente porque la nave está en navegación. Inténtelo de nuevo en modo SCM.
En mode SCM seulement|SCM mode only|Nur im SCM-Modus|Solo en modo SCM
État du véhicule non transmis par le jeu|The game does not send this vehicle's condition|Das Spiel übermittelt den Zustand dieses Fahrzeugs nicht|El juego no transmite el estado de este vehículo
Mettre ma photo|Use my own photo|Eigenes Foto verwenden|Usar mi foto
Changer ma photo|Change my photo|Mein Foto ändern|Cambiar mi foto
Retirer ma photo|Remove my photo|Mein Foto entfernen|Quitar mi foto
Ma photo|My photo|Mein Foto|Mi foto
Photo enregistrée sur ce PC. La tablette la montrera aussi.|Photo saved on this PC. The tablet will show it too.|Foto auf diesem PC gespeichert. Das Tablet zeigt es ebenfalls.|Foto guardada en este PC. La tableta también la mostrará.
Cette image est illisible.|This image cannot be read.|Dieses Bild ist nicht lesbar.|No se puede leer esta imagen.
La photo n'a pas pu être retirée.|The photo could not be removed.|Das Foto konnte nicht entfernt werden.|No se ha podido quitar la foto.
Fabrication|Crafting|Herstellung|Fabricación
Mission la plus proche|Nearest mission|Nächste Mission|Misión más cercana
Télécharger les lieux|Download the locations|Orte herunterladen|Descargar los lugares
Ici|Here|Hier|Aquí
Ce système|This system|Dieses System|Este sistema
1 saut|1 jump|1 Sprung|1 salto
{0} sauts|{0} jumps|{0} Sprünge|{0} saltos
Au plus près :|Nearest:|Am nächsten:|Más cercano:
Proposée près de :|Offered near:|Angeboten nahe:|Ofrecida cerca de:
parmi {0} lieux possibles|out of {0} possible places|von {0} möglichen Orten|entre {0} lugares posibles
Proposée là où vous êtes, lieu exact donné en jeu.|Offered where you are, exact place given in game.|Wird an deinem Standort angeboten, genauer Ort im Spiel.|Ofrecida donde estás, el lugar exacto se indica en el juego.
Lieu exact inconnu. Système :|Exact place unknown. System:|Genauer Ort unbekannt. System:|Lugar exacto desconocido. Sistema:
Proposée dans tout le système, lieu exact donné en jeu.|Offered across the whole system, exact place given in game.|Wird im ganzen System angeboten, genauer Ort im Spiel.|Ofrecida en todo el sistema, el lugar exacto se indica en el juego.
Lieu inconnu.|Place unknown.|Ort unbekannt.|Lugar desconocido.
À prendre depuis :|Pick it up from:|Annehmbar in:|Se acepta desde:
Une autre mission est à faire avant.|Another mission must be done first.|Vorher ist eine andere Mission nötig.|Antes hay que hacer otra misión.
Donne un plan parmi {0} possibles.|Gives one blueprint out of {0} possible.|Gibt einen von {0} möglichen Bauplänen.|Da un plano entre {0} posibles.
dont une ici|one of them here|eine davon hier|una de ellas aquí
dont une dans ce système|one of them in this system|eine davon in diesem System|una de ellas en este sistema
la plus proche à {0}|nearest {0} away|nächste in {0} Entfernung|la más cercana a {0}
Position inconnue : les missions ne sont pas classées. Connectez le jeu et entrez dans l'univers.|Position unknown: missions are not sorted. Connect the game and enter the universe.|Position unbekannt: Missionen sind nicht sortiert. Verbinde das Spiel und betritt das Universum.|Posición desconocida: las misiones no están ordenadas. Conecta el juego y entra en el universo.
Pour classer les missions par distance, ouvrez cet écran sur le PC et téléchargez les lieux.|To sort missions by distance, open this screen on the PC and download the locations.|Um Missionen nach Entfernung zu sortieren, öffne diese Ansicht am PC und lade die Orte herunter.|Para ordenar las misiones por distancia, abre esta pantalla en el PC y descarga los lugares.
Pour classer les missions par distance, téléchargez leurs lieux (environ 200 Mo, une à deux minutes, depuis le wiki Star Citizen).|To sort missions by distance, download their locations (about 200 MB, one to two minutes, from the Star Citizen wiki).|Um Missionen nach Entfernung zu sortieren, lade ihre Orte herunter (etwa 200 MB, ein bis zwei Minuten, vom Star-Citizen-Wiki).|Para ordenar las misiones por distancia, descarga sus lugares (unos 200 MB, uno o dos minutos, desde el wiki de Star Citizen).
Téléchargement : {0} Mo reçus|Downloading: {0} MB received|Download: {0} MB empfangen|Descarga: {0} MB recibidos
Le téléchargement a échoué. Réessayez plus tard.|The download failed. Try again later.|Der Download ist fehlgeschlagen. Versuche es später erneut.|La descarga ha fallado. Inténtalo más tarde.
Mode expert|Expert mode|Expertenmodus|Modo experto
Affiche l'énergie du vaisseau, ses boucliers face par face et ses armes.|Shows the ship's power, its shields face by face and its weapons.|Zeigt die Energie des Schiffs, seine Schilde Seite für Seite und seine Waffen.|Muestra la energía de la nave, sus escudos cara por cara y sus armas.
Énergie du vaisseau|Ship power|Schiffsenergie|Energía de la nave
Prenez les commandes d'un vaisseau pour voir son énergie.|Take the controls of a ship to see its power.|Übernimm das Steuer eines Schiffs, um seine Energie zu sehen.|Toma los mandos de una nave para ver su energía.
Tout le vaisseau|Whole ship|Ganzes Schiff|Toda la nave
Énergie propulseurs|Thruster power|Schubdüsenenergie|Energía de propulsores
Allumé|On|An|Encendido
Éteint ou absent|Off or not fitted|Aus oder nicht vorhanden|Apagado o ausente
Systèmes|Systems|Systeme|Sistemas
Tout autour|All around|Rundum|Alrededor
Face {0}|Face {0}|Seite {0}|Cara {0}
Baisser|Decrease|Verringern|Bajar
Augmenter|Increase|Erhöhen|Aumentar
Le jeu ne transmet pas encore la répartition de puissance entre les modules, et ne laisse pas la console la régler.|The game does not share how power is split between modules yet, and does not let the console set it.|Das Spiel übermittelt die Energieverteilung zwischen den Modulen noch nicht und lässt die Konsole sie nicht einstellen.|El juego aún no comunica el reparto de energía entre los módulos y no deja que la consola lo ajuste.
Gauche|Left|Links|Izquierda
Droite|Right|Rechts|Derecha
Installer les nouvelles versions au lancement|Install new versions at start-up|Neue Versionen beim Start installieren|Instalar las nuevas versiones al iniciar
Installer et redémarrer la console|Install and restart the console|Installieren und Konsole neu starten|Instalar y reiniciar la consola
Tenir la console à jour ? À son lancement, elle demandera le dernier numéro de version à GitHub et installera la nouvelle version, sans rien envoyer de votre partie.|Keep the console up to date? When it starts, it will ask GitHub for the latest version number and install the new version, without sending anything about your game.|Konsole aktuell halten? Beim Start fragt sie GitHub nach der neuesten Versionsnummer und installiert die neue Version, ohne etwas über dein Spiel zu senden.|¿Mantener la consola al día? Al iniciarse, pedirá a GitHub el último número de versión e instalará la nueva versión, sin enviar nada de tu partida.
Oui, l'installer seule|Yes, install automatically|Ja, automatisch installieren|Sí, instalar automáticamente
Me prévenir seulement|Only tell me|Nur informieren|Solo avisarme
Mise à jour : recherche…|Update: checking…|Update: Suche…|Actualización: buscando…
Mise à jour : téléchargement, {0} %|Update: downloading, {0}%|Update: Download, {0} %|Actualización: descarga, {0} %
Mise à jour : vérification du programme…|Update: checking the program…|Update: Programm wird geprüft…|Actualización: comprobando el programa…
Mise à jour : la console redémarre…|Update: the console is restarting…|Update: Konsole startet neu…|Actualización: la consola se reinicia…
Le téléchargement de la mise à jour a échoué. Réessayez plus tard.|The update download failed. Try again later.|Der Download des Updates ist fehlgeschlagen. Versuche es später erneut.|La descarga de la actualización ha fallado. Inténtalo más tarde.
Le fichier reçu n'est pas celui publié : rien n'a été installé.|The file received is not the published one: nothing was installed.|Die empfangene Datei ist nicht die veröffentlichte: Es wurde nichts installiert.|El archivo recibido no es el publicado: no se ha instalado nada.
La nouvelle version n'a pas démarré à l'essai : rien n'a été installé.|The new version did not start when tested: nothing was installed.|Die neue Version ist beim Test nicht gestartet: Es wurde nichts installiert.|La nueva versión no arrancó en la prueba: no se ha instalado nada.
Windows empêche de remplacer le programme. Installez la nouvelle version à la main.|Windows prevents the program from being replaced. Install the new version by hand.|Windows verhindert das Ersetzen des Programms. Installiere die neue Version von Hand.|Windows impide reemplazar el programa. Instala la nueva versión a mano.
Où en trouver|Where to find it|Fundorte|Dónde encontrarlo
Tout près|Very close|Ganz in der Nähe|Muy cerca
Aucun gisement connu.|No known deposit.|Kein bekanntes Vorkommen.|Ningún yacimiento conocido.
Votre système d'abord, puis les endroits riches les plus proches de vous.|Your system first, then the rich spots closest to you.|Zuerst dein System, dann die ergiebigen Orte in deiner Nähe.|Primero tu sistema, luego los lugares ricos más cercanos a ti.
Position inconnue : classé par richesse seulement.|Unknown position: sorted by richness only.|Position unbekannt: nur nach Ergiebigkeit sortiert.|Posición desconocida: ordenado solo por riqueza.
Trouver, vendre et raffiner|Find, sell and refine|Finden, verkaufen und raffinieren|Encontrar, vender y refinar
Sous chaque matière à miner : le meilleur endroit proche de vous, et la part de ce minerai parmi les gisements.|Under each material you can mine: the best spot near you, and this ore's share of the deposits.|Unter jedem abbaubaren Material: der beste Ort in deiner Nähe und der Anteil dieses Erzes an den Vorkommen.|Debajo de cada material que se mina: el mejor lugar cerca de ti y la proporción de este mineral entre los yacimientos.
Pour savoir où miner ces matières, téléchargez les prix et les gisements.|To know where to mine these materials, download the prices and deposits.|Lade Preise und Vorkommen herunter, um zu sehen, wo du diese Materialien abbauen kannst.|Para saber dónde minar estos materiales, descarga los precios y los yacimientos.
Télécharger les gisements|Download the deposits|Vorkommen herunterladen|Descargar los yacimientos
Mode de jeu|Play style|Spielmodus|Modo de juego
Automatique|Automatic|Automatisch|Automático
Exploration|Exploration|Erkundung|Exploración
Outils du mode de jeu|Play style tools|Werkzeuge des Spielmodus|Herramientas del modo de juego
Demander la zone de chargement|Request the loading area|Ladebereich anfordern|Pedir la zona de carga
Éloigner la charge tractée|Push the towed load away|Gezogene Ladung wegschieben|Alejar la carga remolcada
Rapprocher la charge tractée|Bring the towed load closer|Gezogene Ladung heranholen|Acercar la carga remolcada
Température extérieure|Outside temperature|Außentemperatur|Temperatura exterior
Air respirable|Breathable air|Atembare Luft|Aire respirable
Interdites ici|Forbidden here|Hier verboten|Prohibidas aquí
Autorisées|Allowed|Erlaubt|Permitidas
Il faut d'abord télécharger les prix et les gisements.|Download the prices and deposits first.|Lade zuerst die Preise und Vorkommen herunter.|Primero hay que descargar los precios y los yacimientos.
Choisissez un minerai.|Choose an ore.|Wähle ein Erz.|Elige un mineral.
Pour vos fabrications|For your crafting|Für deine Fertigung|Para tus fabricaciones
À miner ici|To mine here|Hier abbaubar|Para minar aquí
Aucune donnée de bouclier.|No shield data.|Keine Schilddaten.|Sin datos de escudos.
Aucune arme annoncée par le jeu.|The game reports no weapon.|Das Spiel meldet keine Waffe.|El juego no indica ningún arma.
Armes portées|Weapons carried|Getragene Waffen|Armas que llevas
Aucune arme portée connue.|No known weapon carried.|Keine getragene Waffe bekannt.|Ningún arma conocida.
Soins|Healing|Heilung|Curación
Stylos médicaux|Med pens|MedPens|Plumas médicas
Aucun stylo médical connu.|No known med pen.|Kein MedPen bekannt.|Ninguna pluma médica conocida.
Contrats en cours|Current contracts|Laufende Aufträge|Contratos en curso
Aucun contrat en cours.|No current contract.|Kein laufender Auftrag.|Ningún contrato en curso.
Meilleurs trajets de ce système|Best routes in this system|Beste Routen in diesem System|Mejores rutas de este sistema
Régler la soute et le budget|Set cargo space and budget|Laderaum und Budget einstellen|Ajustar la bodega y el presupuesto
Aucun relevé dans ce système.|No report in this system.|Keine Meldung in diesem System.|Ningún dato en este sistema.
Meilleurs prix de vente par SCU, dans votre système.|Best selling prices per SCU, in your system.|Beste Verkaufspreise pro SCU in deinem System.|Mejores precios de venta por SCU, en tu sistema.
Stations les plus proches|Closest stations|Nächste Stationen|Estaciones más cercanas
Position inconnue.|Unknown position.|Position unbekannt.|Posición desconocida.
Ouvrir la carte|Open the map|Karte öffnen|Abrir el mapa
Aucun résultat.|No result.|Kein Ergebnis.|Ningún resultado.
Le lieu de minage le plus proche de vous.|The mining spot closest to you.|Der nächste Abbauort in deiner Nähe.|El lugar de minería más cercano a ti.
À miner au plus près|To mine nearby|In der Nähe abbaubar|Para minar cerca
Dernier lieu connu : {0}|Last known place: {0}|Letzter bekannter Ort: {0}|Último lugar conocido: {0}
Tourelle de minage|Mining turret|Bergbauturm|Torreta de minería
Commande active|Active mode|Aktiver Modus|Modo activo
Chargement…|Loading…|Wird geladen…|Cargando…
En mode scan seulement|Scan mode only|Nur im Scanmodus|Solo en modo escaneo
Ma soute|My cargo hold|Mein Frachtraum|Mi bodega
Dans la soute|In the hold|Im Frachtraum|En la bodega
Miné depuis le départ|Mined since the start|Seit Beginn abgebaut|Minado desde el inicio
Qualité|Quality|Qualität|Calidad
Quantité|Quantity|Menge|Cantidad
Matière inerte|Inert material|Inertes Material|Materia inerte
Activer la lecture|Turn on reading|Auslesen einschalten|Activar la lectura
Arrêter la lecture|Stop reading|Auslesen beenden|Detener la lectura
Repartir de zéro|Start again from zero|Neu bei null beginnen|Empezar de cero
Rien de nouveau pour l’instant.|Nothing new yet.|Noch nichts Neues.|Nada nuevo por ahora.
Nom pas encore reconnu|Name not recognised yet|Name noch nicht erkannt|Nombre aún no reconocido
Pas lue avec certitude|Not read with certainty|Nicht sicher gelesen|No leída con certeza
À activer depuis la console du PC.|Turn it on from the console on the PC.|In der Konsole auf dem PC einschalten.|Se activa desde la consola del PC.
Lecture du panneau…|Reading the panel…|Anzeige wird gelesen…|Leyendo el panel…
En pause : la lecture reprend dans une tourelle du MOLE, en mode minage.|Paused: reading resumes in a MOLE turret, in mining mode.|Pausiert: Das Auslesen läuft in einem MOLE-Turm im Bergbaumodus weiter.|En pausa: la lectura se reanuda en una torreta del MOLE, en modo minería.
Le jeu n’est pas ouvert sur ce PC.|The game is not open on this PC.|Das Spiel ist auf diesem PC nicht geöffnet.|El juego no está abierto en este PC.
En pause : une fenêtre couvre le jeu.|Paused: a window is covering the game.|Pausiert: Ein Fenster verdeckt das Spiel.|En pausa: una ventana cubre el juego.
Votre affichage n’est pas encore pris en charge : le jeu doit faire 1440 points de haut.|Your display is not supported yet: the game must be 1440 pixels high.|Ihre Anzeige wird noch nicht unterstützt: Das Spiel muss 1440 Pixel hoch sein.|Tu pantalla aún no es compatible: el juego debe tener 1440 píxeles de alto.
Panneau illisible pour l’instant. Nouvel essai dans quelques secondes.|Panel unreadable for now. Trying again in a few seconds.|Anzeige momentan nicht lesbar. Neuer Versuch in wenigen Sekunden.|Panel ilegible por ahora. Nuevo intento en unos segundos.
La lecture a échoué. Nouvel essai dans quelques secondes.|Reading failed. Trying again in a few seconds.|Auslesen fehlgeschlagen. Neuer Versuch in wenigen Sekunden.|La lectura ha fallado. Nuevo intento en unos segundos.
Le jeu n’affiche que sept lignes : les plus petites peuvent manquer.|The game shows only seven rows: the smallest may be missing.|Das Spiel zeigt nur sieben Zeilen: Die kleinsten können fehlen.|El juego solo muestra siete líneas: pueden faltar las más pequeñas.
La console n’a pas pu enregistrer ce choix.|The console could not save this choice.|Die Konsole konnte diese Auswahl nicht speichern.|La consola no pudo guardar esta elección.
Le jeu n’envoie pas le contenu de la soute. La console peut le lire à l’écran : seulement le panneau Cargo, dans une tourelle du MOLE. L’image reste sur ce PC et n’est pas gardée.|The game does not send the contents of the hold. The console can read it on screen: only the Cargo panel, in a MOLE turret. The image stays on this PC and is not kept.|Das Spiel sendet den Inhalt des Frachtraums nicht. Die Konsole kann ihn vom Bildschirm ablesen: nur die Cargo-Anzeige, in einem MOLE-Turm. Das Bild bleibt auf diesem PC und wird nicht gespeichert.|El juego no envía el contenido de la bodega. La consola puede leerlo en pantalla: solo el panel Cargo, en una torreta del MOLE. La imagen se queda en este PC y no se guarda.
Où raffiner|Where to refine|Wo raffinieren|Dónde refinar
Meilleur gain|Best income|Bester Erlös|Mejor ganancia
Meilleur rendement|Best yield|Beste Ausbeute|Mejor rendimiento
Plus proche|Closest|Am nächsten|Más cercana
Classer par|Sort by|Sortieren nach|Ordenar por
Bonus|Bonus|Bonus|Bonificación
inconnu|unknown|unbekannt|desconocida
Prix inconnu|Price unknown|Preis unbekannt|Precio desconocido
À vendre|Sell at|Verkaufen bei|Vender en
À vendre dans un autre système|Sell in another system|In einem anderen System verkaufen|Vender en otro sistema
Aucun minerai à raffiner pour l’instant.|No ore to refine yet.|Noch kein Erz zum Raffinieren.|Aún no hay mineral que refinar.
Les minerais marqués « ? » ne sont pas encore comptés.|Ores marked “?” are not counted yet.|Mit „?“ markierte Erze sind noch nicht mitgezählt.|Los minerales marcados con «?» aún no se cuentan.
Estimation : frais et durée de raffinage non comptés, et la qualité n’est pas prise en compte. Prix et bonus relevés par des joueurs.|Estimate: refining fees and time are not included, and quality is not taken into account. Prices and bonuses reported by players.|Schätzung: Raffineriekosten und -dauer sind nicht enthalten, die Qualität wird nicht berücksichtigt. Preise und Boni von Spielern gemeldet.|Estimación: no incluye los costes ni la duración del refinado, y no tiene en cuenta la calidad. Precios y bonificaciones comunicados por jugadores.
Aucun minerai lu : la soute est vide, ou le décor derrière le panneau est trop lumineux.|No ore read: the hold is empty, or the view behind the panel is too bright.|Kein Erz gelesen: Der Frachtraum ist leer oder der Hintergrund hinter der Anzeige ist zu hell.|Ningún mineral leído: la bodega está vacía o el fondo detrás del panel es demasiado luminoso.
Sessions|Sessions|Sitzungen|Sesiones
Sessions passées|Past sessions|Frühere Sitzungen|Sesiones anteriores
Argent|Money|Geld|Dinero
Contrat|Contract|Auftrag|Contrato
Vaisseau perdu|Ship lost|Schiff verloren|Nave perdida
Plan obtenu|Blueprint received|Bauplan erhalten|Plano obtenido
Accepté|Accepted|Angenommen|Aceptado
Bilan|Summary|Bilanz|Balance
Miné|Mined|Abgebaut|Minado
Dernière soute lue|Last hold reading|Zuletzt gelesener Frachtraum|Última bodega leída
Déroulé|Timeline|Verlauf|Cronología
Contrats terminés|Contracts completed|Abgeschlossene Aufträge|Contratos completados
Vaisseaux perdus|Ships lost|Verlorene Schiffe|Naves perdidas
Rien de noté pendant cette session.|Nothing was recorded during this session.|In dieser Sitzung wurde nichts notiert.|No se anotó nada en esta sesión.
Supprimer cette session|Delete this session|Diese Sitzung löschen|Eliminar esta sesión
Confirmer la suppression ?|Confirm deletion?|Löschen bestätigen?|¿Confirmar la eliminación?
La session n’a pas pu être supprimée.|The session could not be deleted.|Die Sitzung konnte nicht gelöscht werden.|No se pudo eliminar la sesión.
La base des sessions n’a pas pu être ouverte sur ce PC.|The session database could not be opened on this PC.|Die Sitzungsdatenbank konnte auf diesem PC nicht geöffnet werden.|No se pudo abrir la base de datos de sesiones en este PC.
Votre prochaine session de jeu s’inscrira ici.|Your next play session will appear here.|Ihre nächste Spielsitzung erscheint hier.|Tu próxima sesión de juego aparecerá aquí.
Une session se termine après une demi-heure sans jeu. Tout reste sur ce PC, dans le fichier donnees/sessions.db.|A session ends after half an hour without playing. Everything stays on this PC, in the file donnees/sessions.db.|Eine Sitzung endet nach einer halben Stunde ohne Spiel. Alles bleibt auf diesem PC, in der Datei donnees/sessions.db.|Una sesión termina tras media hora sin jugar. Todo se queda en este PC, en el archivo donnees/sessions.db.
Reconstituée|Rebuilt|Rekonstruiert|Reconstruida
Achats en boutique|Shop purchases|Einkäufe im Laden|Compras en tienda
Les sessions n’ont pas pu être lues. Rechargez la page.|The sessions could not be read. Reload the page.|Die Sitzungen konnten nicht gelesen werden. Laden Sie die Seite neu.|No se pudieron leer las sesiones. Recarga la página.
Partie jouée sans la console, reconstituée d’après les journaux du jeu. L’argent gagné, les minerais et le temps à bord n’y figurent pas.|Played without the console, rebuilt from the game logs. Money earned, ores and time aboard are not included.|Ohne die Konsole gespielt, aus den Spielprotokollen rekonstruiert. Verdientes Geld, Erze und Zeit an Bord fehlen darin.|Partida jugada sin la consola, reconstruida a partir de los registros del juego. No incluye el dinero ganado, los minerales ni el tiempo a bordo.
Signaler un problème|Report a problem|Problem melden|Informar de un problema
Rien n’est envoyé tout seul : relisez ce rapport, puis transmettez-le vous-même. Il ne contient ni pseudo, ni solde, ni lieu, ni phrase secrète, sauf si vous les écrivez dans la description.|Nothing is sent by itself: read this report, then pass it on yourself. It contains no handle, balance, location or passphrase, unless you write them in the description.|Nichts wird von selbst gesendet: Lies den Bericht und gib ihn selbst weiter. Er enthält weder Handle noch Guthaben, Ort oder Passphrase, außer du schreibst sie in die Beschreibung.|Nada se envía solo: revisa este informe y compártelo tú. No contiene alias, saldo, lugar ni frase secreta, salvo que los escribas en la descripción.
Que se passe-t-il ?|What is happening?|Was passiert?|¿Qué ocurre?
Exemple : hydratation 40 % dans le jeu, 75 % dans la console|Example: hydration 40% in the game, 75% in the console|Beispiel: Flüssigkeit 40 % im Spiel, 75 % in der Konsole|Ejemplo: hidratación 40 % en el juego, 75 % en la consola
Ouvrir un ticket public sur GitHub|Open a public ticket on GitHub|Öffentliches Ticket auf GitHub öffnen|Abrir un ticket público en GitHub
Enregistrer le rapport|Save the report|Bericht speichern|Guardar el informe
Dossier du jeu|Game folder|Spielordner|Carpeta del juego
Dossier de Star Citizen|Star Citizen folder|Star-Citizen-Ordner|Carpeta de Star Citizen
Dans l’explorateur Windows, ouvrez le dossier du jeu, cliquez dans la barre d’adresse, copiez, puis collez ici. La console ne fait que le lire.|In Windows Explorer, open the game folder, click the address bar, copy, then paste here. The console only reads it.|Öffne den Spielordner im Windows-Explorer, klicke in die Adressleiste, kopiere und füge hier ein. Die Konsole liest ihn nur.|En el explorador de Windows, abre la carpeta del juego, haz clic en la barra de direcciones, copia y pega aquí. La consola solo la lee.
Utiliser ce dossier|Use this folder|Diesen Ordner verwenden|Usar esta carpeta
Chercher tout seul|Find it automatically|Automatisch suchen|Buscar automáticamente
Collez un chemin complet, qui commence par la lettre du disque.|Paste a full path, starting with the drive letter.|Füge einen vollständigen Pfad ein, der mit dem Laufwerksbuchstaben beginnt.|Pega una ruta completa, que empiece por la letra de la unidad.
Aucun Game.log dans ce dossier. Vérifiez-le, ou lancez le jeu une première fois.|No Game.log in this folder. Check it, or start the game once.|Keine Game.log in diesem Ordner. Prüfe ihn oder starte das Spiel einmal.|No hay ningún Game.log en esta carpeta. Compruébala o inicia el juego una vez.
Windows n’arrive pas à lire ce disque. Vérifiez qu’il est bien branché et en bon état.|Windows cannot read this drive. Check that it is connected and in good condition.|Windows kann dieses Laufwerk nicht lesen. Prüfe, ob es angeschlossen und in Ordnung ist.|Windows no puede leer esta unidad. Comprueba que está conectada y en buen estado.
Dossier utilisé, mais la console n’a pas pu le garder pour la prochaine fois.|Folder in use, but the console could not save it for next time.|Ordner wird verwendet, konnte aber nicht für das nächste Mal gespeichert werden.|Carpeta en uso, pero la consola no pudo guardarla para la próxima vez.
Dossier refusé.|Folder refused.|Ordner abgelehnt.|Carpeta rechazada.
Jeu trouvé.|Game found.|Spiel gefunden.|Juego encontrado.
Jeu introuvable, et un disque ne répond pas. Indiquez le dossier du jeu ci-dessous.|Game not found, and a drive is not responding. Enter the game folder below.|Spiel nicht gefunden, und ein Laufwerk antwortet nicht. Gib den Spielordner unten an.|Juego no encontrado y una unidad no responde. Indica la carpeta del juego abajo.
Jeu introuvable. Indiquez son dossier ci-dessous.|Game not found. Enter its folder below.|Spiel nicht gefunden. Gib den Ordner unten an.|Juego no encontrado. Indica su carpeta abajo.
Parcourir…|Browse…|Durchsuchen…|Examinar…
Guide de démarrage|Setup guide|Startanleitung|Guía de inicio
Windows et raccourcis|Windows and shortcuts|Windows und Tastenkürzel|Windows y atajos
Premier lancement|First start|Erster Start|Primer inicio
Ouvrir la console quand Star Citizen se lance|Open the console when Star Citizen starts|Konsole öffnen, wenn Star Citizen startet|Abrir la consola cuando se inicia Star Citizen
Elle attend alors sans fenêtre dès l’ouverture de Windows, avec une icône près de l’horloge.|It then waits without a window from Windows startup, with an icon near the clock.|Sie wartet dann ab dem Windows-Start ohne Fenster, mit einem Symbol neben der Uhr.|Espera entonces sin ventana desde el inicio de Windows, con un icono junto al reloj.
Rouvrir la fenêtre au même endroit|Reopen the window in the same place|Fenster an derselben Stelle öffnen|Volver a abrir la ventana en el mismo lugar
Placez-la une fois sur votre deuxième écran : elle y reviendra. Avec Edge, Chrome ou Brave.|Move it to your second screen once: it will come back there. With Edge, Chrome or Brave.|Verschiebe es einmal auf deinen zweiten Bildschirm: Es kehrt dorthin zurück. Mit Edge, Chrome oder Brave.|Colócala una vez en tu segunda pantalla: volverá allí. Con Edge, Chrome o Brave.
Raccourcis clavier, même pendant le jeu|Keyboard shortcuts, even while playing|Tastenkürzel, auch während des Spiels|Atajos de teclado, incluso durante el juego
Lieu à préciser|Location to follow|Ort folgt|Lugar por precisar
Ils agissent sur la console, jamais dans le jeu. L’appel à l’aide prévient votre équipe sans donner votre position : vous pouvez ensuite écrire où vous êtes.|They act on the console, never in the game. The call for help alerts your team without giving your position: you can then type where you are.|Sie wirken auf die Konsole, nie im Spiel. Der Hilferuf alarmiert dein Team, ohne deine Position zu nennen: Danach kannst du schreiben, wo du bist.|Actúan sobre la consola, nunca en el juego. La petición de ayuda avisa a tu equipo sin dar tu posición: después puedes escribir dónde estás.
Appel non envoyé : vous n’êtes dans aucune équipe|Call not sent: you are not in a team|Ruf nicht gesendet: Du bist in keinem Team|Petición no enviada: no estás en ningún equipo
Appel à l’aide envoyé|Call for help sent|Hilferuf gesendet|Petición de ayuda enviada
Appel à l’aide non envoyé|Call for help not sent|Hilferuf nicht gesendet|Petición de ayuda no enviada
Jeu introuvable. Indiquez où il est installé.|Game not found. Show where it is installed.|Spiel nicht gefunden. Gib an, wo es installiert ist.|Juego no encontrado. Indica dónde está instalado.
Télémétrie du jeu|Game telemetry|Spieltelemetrie|Telemetría del juego
Activée, mais les commandes sont coupées.|On, but commands are off.|Aktiviert, aber die Befehle sind aus.|Activada, pero los comandos están desactivados.
Activée dans les options du jeu.|On in the game options.|In den Spieloptionen aktiviert.|Activada en las opciones del juego.
C’est elle qui envoie vos données à la console, sur ce PC seulement.|It sends your data to the console, on this PC only.|Sie sendet deine Daten an die Konsole, nur auf diesem PC.|Envía tus datos a la consola, solo en este PC.
Activer|Turn on|Aktivieren|Activar
Connexion|Connection|Verbindung|Conexión
La console reçoit le jeu.|The console is receiving the game.|Die Konsole empfängt das Spiel.|La consola recibe el juego.
Lancez le jeu et entrez dans l’univers, puis reliez la console.|Start the game and enter the universe, then link the console.|Starte das Spiel, betritt das Universum und verbinde dann die Konsole.|Inicia el juego y entra en el universo; luego conecta la consola.
Collez la phrase secrète affichée dans les options du jeu.|Paste the passphrase shown in the game options.|Füge die in den Spieloptionen angezeigte Passphrase ein.|Pega la frase secreta que aparece en las opciones del juego.
Relier|Link|Verbinden|Conectar
Tablette ou téléphone|Tablet or phone|Tablet oder Handy|Tableta o teléfono
Un appareil est relié.|A device is linked.|Ein Gerät ist verbunden.|Hay un dispositivo conectado.
Facultatif : le Pupitre et ses boutons sur un autre écran.|Optional: the Control desk and its buttons on another screen.|Optional: das Bedienpult und seine Tasten auf einem anderen Bildschirm.|Opcional: los Mandos y sus botones en otra pantalla.
Relier un appareil|Link a device|Gerät verbinden|Conectar un dispositivo
Suivez ces étapes dans l’ordre. Chaque coche s’allume toute seule.|Follow these steps in order. Each tick turns on by itself.|Folge diesen Schritten der Reihe nach. Jedes Häkchen erscheint von selbst.|Sigue estos pasos en orden. Cada marca se activa sola.
Tout est prêt. Bon vol !|All set. Fly safe!|Alles bereit. Guten Flug!|Todo listo. ¡Buen vuelo!
Étape faite|Step done|Schritt erledigt|Paso completado
Étape à faire|Step to do|Schritt offen|Paso pendiente
Écran précédent|Previous screen|Vorheriger Bildschirm|Pantalla anterior
Écran suivant|Next screen|Nächster Bildschirm|Pantalla siguiente
Montrer la console|Show the console|Konsole zeigen|Mostrar la consola
Appeler mon équipe à l’aide|Call my team for help|Mein Team um Hilfe rufen|Pedir ayuda a mi equipo
Ce raccourci sert déjà à une autre action.|This shortcut is already used for another action.|Dieses Kürzel wird bereits für eine andere Aktion verwendet.|Este atajo ya se usa para otra acción.
Windows a refusé ce réglage.|Windows refused this setting.|Windows hat diese Einstellung abgelehnt.|Windows ha rechazado este ajuste.
Un autre programme utilise déjà un de ces raccourcis. Choisissez-en un autre.|Another program already uses one of these shortcuts. Choose another.|Ein anderes Programm verwendet bereits eines dieser Kürzel. Wähle ein anderes.|Otro programa ya usa uno de estos atajos. Elige otro.
Appuyez sur les touches…|Press the keys…|Tasten drücken…|Pulsa las teclas…
Ajoutez Ctrl ou Alt : seule, cette touche manquerait au jeu.|Add Ctrl or Alt: on its own, this key would be missing in the game.|Füge Strg oder Alt hinzu: Allein würde diese Taste im Spiel fehlen.|Añade Ctrl o Alt: sola, esta tecla faltaría en el juego.
Ctrl|Ctrl|Strg|Ctrl
Maj|Shift|Umschalt|Mayús
Espace|Space|Leertaste|Espacio
Page préc.|Page Up|Bild auf|Re Pág
Page suiv.|Page Down|Bild ab|Av Pág
Fin|End|Ende|Fin
Début|Home|Pos1|Inicio
Inser|Insert|Einfg|Insert
Suppr|Delete|Entf|Supr
ATH avancé|Advanced HUD|Erweitertes HUD|HUD avanzado
Le mode quantum demande le mode navigation. Appuyez d'abord sur « Mode navigation ».|Quantum mode needs navigation mode. Press “Navigation mode” first.|Der Quantummodus braucht den Navigationsmodus. Drücke zuerst „Navigationsmodus“.|El modo quantum necesita el modo de navegación. Pulsa primero «Modo navegación».
Le jeu refuse cette phrase : il en a sans doute créé une nouvelle. Cliquez sur « Utiliser la phrase du jeu », ou copiez-la dans ses options.|The game refuses this passphrase: it has probably made a new one. Click “Use the game's passphrase”, or copy it from the game options.|Das Spiel lehnt diese Passphrase ab: Es hat wohl eine neue erstellt. Klicke auf „Passphrase des Spiels verwenden“ oder kopiere sie aus den Spieloptionen.|El juego rechaza esta frase: seguramente ha creado una nueva. Haz clic en «Usar la frase del juego» o cópiala de las opciones del juego.
`;
