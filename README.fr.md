# Verse Console (Console de bord)

[English](README.md) | **Français** | [Deutsch](README.de.md) | [Español](README.es.md)

**Le second écran de votre vaisseau.** Verse Console affiche votre cockpit Star Citizen sur un autre écran, une tablette ou un téléphone : boucliers, carburant et signes vitaux en direct, une carte qui vous suit, les missions autour de vous et de gros boutons qui agissent dans le jeu.

**[Télécharger pour Windows](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe)** (un seul fichier, rien à installer, gratuit)

![Cockpit avec l'hologramme du vaisseau](captures/cockpit.png)

![Modes de jeu du Pupitre, ici Minage](captures/modes.png)

| Pupitre | Pilote |
|---|---|
| ![Pupitre](captures/pupitre.png) | ![Pilote](captures/pilote.png) |
| **Carte** | **Missions** |
| ![Carte](captures/carte.png) | ![Missions](captures/missions.png) |
| **Équipe** | **Commerce** |
| ![Équipe](captures/equipe.png) | ![Commerce](captures/commerce.png) |
| **Téléphone ou tablette** | **Affichage pour OBS** |
| ![Téléphone ou tablette](captures/tablette.png) | ![Affichage pour OBS](captures/obs.png) |
| **Minage** | **Vendre et raffiner** |
| ![Minage](captures/minage.png) | ![Vendre et raffiner](captures/raffinage.png) |
| **Mode expert** | **Transport** |
| ![Mode expert](captures/expert.png) | ![Transport](captures/transport.png) |

![Une tourelle de minage du MOLE dans le Pupitre](captures/tourelle.png)

![Soute et meilleures raffineries](captures/soute.png)

![Sessions passées](captures/sessions.png)

![Plans de fabrication](captures/plans.png)

![Alertes](captures/alertes.png)

![Historique](captures/historique.png)

![Achats](captures/achats.png)

![Ranger l'écran](captures/rangement.png)

<sub>Captures du mode démo, avec des données d'exemple et l'interface en anglais. Photos du Star Citizen Wiki, recadrées par l'interface : vaisseau par [Weehamster](https://starcitizen.tools/File:Cutlass_Black_in_space_-_Above.jpg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), équipement par [LordMcKay](https://starcitizen.tools/File:OverlordSetGilded.png) (CC0), [Elto](https://starcitizen.tools/File:Survivalist_heavy_helmet_gold.png) et Weehamster ([1](https://starcitizen.tools/File:Beacon_US_Base_-_SCT_BG.jpg), [2](https://starcitizen.tools/File:CSP-68H_Backpack.png)) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Les captures du cockpit et du pilote sont partagées sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).</sub>

## Pourquoi vous allez l'aimer
- **Il suit ce que vous faites.** Posé, en quantum, en combat, au minage ou à pied : les chiffres et les boutons changent tout seuls. Ou choisissez votre mode de jeu : combat, minage, transport, récupération ou exploration.
- **Il vous prévient à temps.** Missile, boucliers à terre, oxygène ou carburant bas : à l'écran, et à voix haute si vous voulez.
- **Il prend les couleurs de votre vaisseau.** Ambre pour Drake, cyan pour Crusader, vert pour Anvil, avec l'hologramme du vaisseau piloté.
- **Il se joue aussi en équipe.** Un code relie les consoles de vos amis : point de rendez-vous, demande d'aide, liste à cocher, compte à rebours commun et partage du butin.
- **Il parle votre langue.** Français, anglais, allemand ou espagnol, d'après les réglages du jeu.
- **Vous gardez la main.** Il utilise l'API locale officielle du jeu, votre télémétrie reste chez vous, et rien ne part vers le jeu sans votre clic.

Gratuit et non officiel, à usage personnel et non commercial. Il lit `GameTelemetryService` (127.0.0.1:2942) et peut consulter starcitizen-api.com.

## Nouveautés
- **1.15.1** : Si le jeu crée une nouvelle phrase secrète, la console la reprend toute seule. Modes quantum, scan, minage et récupération : un deuxième clic quitte le mode, et le bouton quantum est présent dans tous les modes de vol. Nouveau bouton *ATH avancé*.
- **1.15.0** : La console s'installe dans Windows. Une icône près de l'horloge pour l'ouvrir, la mettre à jour ou la quitter. Elle peut s'ouvrir quand le jeu se lance, se rouvrir sur votre deuxième écran, et répondre à des raccourcis clavier pendant que vous jouez. Un guide de démarrage en quatre étapes avec des coches, et un bouton *Parcourir* pour le dossier du jeu.
- **1.14.2** : Vous pouvez choisir le dossier du jeu : cliquez sur le bouton de liaison en haut à gauche, puis *Dossier du jeu*. Un disque en panne ou débranché n'empêche plus la console de démarrer.
- **1.14.1** : L'oxygène s'appelle maintenant « oxygène du sang » : le jeu n'envoie pas la réserve de la combinaison. Une valeur que le jeu n'envoie pas est affichée « – » sur tous les écrans, jamais 0 %. Nouveau bouton *Signaler un problème* : il prépare un rapport sans informations personnelles, que vous relisez et envoyez vous-même.
- **1.14.0** : Ma soute : dans une tourelle du MOLE, la console peut lire le panneau Cargo à l'écran (minerais, qualité, quantité), puis comparer les raffineries et estimer ce que vaut la cargaison. Chaque partie est gardée, avec l'argent, les vaisseaux, les minerais et le déroulé, et les plus anciennes sont reconstituées d'après les journaux du jeu. L'outil Minage montre aussi les minerais présents dans la même roche, et un bandeau prévient quand le jeu n'envoie plus rien.
- **1.13.3** : Les tourelles de minage, comme celles du MOLE, ont leurs propres boutons dans le Pupitre : laser, modules, scan et ping radar. L'outil Minage s'y ouvre tout seul.
- **1.13.1** : Les longues listes ont une barre de recherche, et les lieux de minage y sont classés du plus proche au plus loin. Le minage part de l'endroit où vous êtes, ou de votre dernier lieu connu quand le jeu est au menu.
- **1.13.0** : Dans Fabrication et Minage, chaque minerai indique où le trouver : les meilleurs endroits, du plus proche de votre personnage au plus loin. Le Pupitre propose des modes de jeu : combat, minage, transport, récupération ou exploration, en vaisseau comme à pied. Les boutons, les chiffres et les outils s'adaptent.
- **1.12.0** : La console sait se mettre à jour toute seule. Si vous acceptez, elle cherche une nouvelle version à son lancement, vérifie le fichier, l'installe et redémarre. Plus besoin de cliquer sur Quitter avant : une version plus récente ferme l'ancienne et prend sa place.
- **1.11.0** : Nouveau mode expert dans le Pupitre : tous les systèmes du vaisseau, les boucliers face par face et les armes sur un seul panneau, avec de gros boutons marche/arrêt pour le vaisseau, les propulseurs, les armes et les boucliers.
- **1.10.0** : Nouvel écran Fabrication. Cherchez un plan et voyez les missions qui peuvent le donner, de la plus proche à la plus lointaine, avec le lieu, la distance et les sauts. Les titres des missions suivent la langue de votre jeu.
- **1.9.4** : Photos de 10 modèles de plus : Constellation Taurus, Vanguard Harbinger et Sentinel, Idris-M, M50, Lynx, MTC, Cyclone MT, Storm et Storm AA. Le bouton en bas de page les télécharge.
- **1.9.3** : Véhicules terrestres : le Cockpit s'ouvre tout seul et montre votre véhicule, même quand le jeu n'envoie que son nom. Pas d'image pour votre vaisseau ? Mettez votre propre photo, la tablette la montre aussi.
- **1.9.2** : Tourelles, après essai en jeu : les réglages du viseur sont grisés en navigation, où le jeu les ignore. Le Pupitre s'ouvre tout seul quand vous entrez en tourelle. Bouton « Viseur unique » renommé. Une page ouverte se recharge seule après une mise à jour.
- **1.9.1** : Tourelles : le Pupitre reconnaît votre tourelle et affiche boucliers, coque, armes prêtes et réglages du viseur. La fausse alerte d'hydrogène bas en tourelle a disparu.
- **1.9.0** : Panneaux déplaçables et masquables, annonce facultative des nouvelles versions, et aide pour activer Game Telemetry.
- **1.8.0** : Achats : où acheter vaisseaux, armes, armures, composants et autres articles, où louer un vaisseau, et ce que vous pouvez vous offrir.
- **1.7.0** : Historique de vos morts, avec la minute qui précède chacune, et de vos vaisseaux : temps à bord, temps en vol, sauts et pertes.
- **1.6.0** : Alertes réglables : voix, son, les deux, écran seul ou rien pour chacune, avec vos propres niveaux, un bouton d'essai et la répétition des alertes graves. Les minuteries terminées sonnent maintenant même sans la voix.
- **1.5.0** : Plans de fabrication : matières, temps et missions qui peuvent donner chaque plan, avec la liste des matières à réunir. Les nouveaux plans se cochent dès que le jeu les annonce. La console signale maintenant un jeu relié qui n'envoie plus de données.
- **1.4.0** : Minage : reconnaître un gisement à sa signature radar, minerais par lieu, prix du brut et du raffiné, meilleure raffinerie et minuteries de raffinage. Véhicules terrestres reconnus à leur siège. Astuce pour la vision nocturne, et mode tir masqué en navigation, où il n'a pas d'effet.
- **1.3.1** : La page ne se fige plus quand la liaison coupe : elle le signale et se reconnecte seule. Poste de pilotage reconnu dès que vous vous asseyez.
- **1.3.0** : Écran Équipe ; trajets et prix du commerce ; affichage pour OBS ; QR code, accès gardé au choix et aide à la connexion pour la tablette.
- **1.2.0** : Journal technique, journal de vol, boutons au choix, réserves, mode discret ; plein écran et écran toujours allumé sur tablette ; boutons Couplé et Mode navigation corrigés.
- **1.1.0 à 1.1.2** : Interface en français, anglais, allemand et espagnol, d'après la langue du jeu ; libellés du cockpit jamais coupés.
- **1.0.0** : Première version.

Tous les téléchargements sont sur la [page des versions](https://github.com/Rj45n/-verse-console/releases).

## Installation et fonctions

- **Lancer** : téléchargez `ConsoleDeBord.exe` depuis la [dernière version](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe) et double-cliquez dessus. L'interface s'ouvre toute seule ; le bouton **Quitter** l'arrête.
- **Première fois** : dans le jeu, Options puis Comms, FOIP, VR & Head Tracking, mettez Game Telemetry (et Game Telemetry Actions pour les boutons) sur Oui, puis collez la phrase secrète dans la console.
- **Données du jeu** : au premier lancement, cliquez sur *Télécharger les données* (environ 200 Mo, une seule fois) pour avoir la carte, les missions et les fiches.
- **Avertissement de Windows** : l'exécutable n'est pas signé. SmartScreen peut afficher « Windows a protégé votre ordinateur ». Vous pouvez aussi lancer le code source, ou fabriquer l'exécutable vous-même.
- **Démo sans le jeu** : `ConsoleDeBord.exe --demo --port 8643`
- **Langue** : lue dans le `user.cfg` du jeu, jamais modifié. Vous pouvez aussi la choisir en bas de la page. Les noms de missions et de lieux restent en anglais.
- **Windows et raccourcis** : en bas de la page. Tout est coupé au départ, sauf la réouverture de la fenêtre au même endroit. Les raccourcis changent d'écran, montrent la console ou appellent votre équipe à l'aide ; ils n'appuient jamais sur une touche dans le jeu. L'appel à l'aide prévient votre équipe sans donner votre position ; vous écrivez ensuite où vous êtes.
- **Pupitre** : chiffres et gros boutons selon la situation (posé, vol, saut, combat, minage, récupération, scan, tourelle, à pied), contrôle avant décollage, gains de la session et minuteries. Un clic envoie une seule commande.
- **Modes de jeu** : en haut du Pupitre, choisissez ce que vous êtes venu faire. Le choix vaut en vaisseau comme à pied, et chaque appareil garde le sien. *Combat* : boucliers face par face, armes et, à pied, armes portées et stylos médicaux. *Minage* : signature radar, où trouver le minerai et quoi miner sur place. *Transport* : contrats en cours, trajets rentables et zone de chargement. *Récupération* : où revendre au meilleur prix. *Exploration* : carburant, scan et stations les plus proches. *Automatique* suit le vaisseau tout seul.
- **Mode expert** : dans le Pupitre, un panneau pour l'énergie du vaisseau. Voyez les systèmes allumés ou en alerte, les boucliers face par face et les armes, et allumez ou coupez le vaisseau, les propulseurs, les armes et les boucliers. Le jeu ne transmet pas encore la répartition de puissance entre les modules.
- **Alertes** : missile, coque, boucliers, carburant, oxygène, armistice, arrivée. Affichées sur tous les écrans, dites à voix haute si vous activez la voix. Elles n'envoient jamais de commande. Pour chacune, choisissez la voix, un son, l'écran seul ou rien, et réglez le niveau de dix d'entre elles. Les alertes graves peuvent se répéter.
- **Historique** : chaque mort avec son lieu, sa cause probable et la dernière minute en courbes (coque, boucliers, santé, oxygène, vitesse), et pour chaque vaisseau le temps à bord, le temps en vol, les sauts et les pertes. Les morts et pertes plus anciennes sont lues dans le journal du jeu. Le jeu ne donne pas la cause d'une mort : la console la déduit. Tout reste sur votre PC, sans le nom des autres joueurs.
- **Sessions passées** : dans le Pupitre, chaque partie avec son résultat, le temps en vol, les vaisseaux, les minerais, les contrats, les morts et le déroulé, à exporter en CSV. Une session se termine après une demi-heure sans jouer. Les parties jouées sans la console sont reconstituées d'après les journaux que garde le jeu, sans l'argent gagné, les minerais ni le temps à bord. Tout reste sur votre PC (`donnees/sessions.db`), sans votre solde ni le nom des autres joueurs.
- **Achats** : où acheter environ 3 000 articles (vaisseaux, armes, armures, composants, matériel de minage, vêtements) et où louer un vaisseau, le lieu le moins cher en premier. Filtrez par rayon, par système ou selon vos moyens. Les prix sont relevés par des joueurs sur UEX, avec leur âge. La liste entière est téléchargée quand vous cliquez : vos recherches et votre solde ne quittent jamais votre PC.
- **Votre disposition** : déplacez les panneaux du Cockpit et du Pupitre en les glissant ou avec des flèches, changez-les de colonne ou masquez-les. Chaque appareil garde la sienne.
- **Nouvelles versions** : si vous acceptez, la console demande à GitHub le dernier numéro de version à son lancement (une fois par heure au plus), installe la nouvelle version et redémarre. Elle ne le fait jamais en pleine partie : un bouton apparaît à la place. Le fichier doit venir de cette page, avoir l'empreinte SHA-256 annoncée par GitHub et démarrer correctement à l'essai, sinon rien n'est remplacé. Vous pouvez aussi choisir d'être seulement prévenu, ou rien du tout.
- **Mise en route plus simple** : jeu fermé, un clic active Game Telemetry dans les réglages du jeu, après avoir gardé une copie de l'ancien fichier avec les données de la console. Un autre clic reprend la phrase secrète du jeu sans la copier à la main. Cette copie contient la phrase secrète : ne la partagez pas.
- **Appel à l'aide** : dans le Pupitre, copie un message avec votre lieu, votre santé et l'état du vaisseau. Vous le collez vous-même, par exemple dans Discord : la console n'envoie rien.
- **Boutons au choix** : *Modifier les boutons* range, retire ou ajoute n'importe quelle commande du jeu, situation par situation. Le réglage reste sur l'appareil.
- **Fil de la partie** : alertes, arrivées et atterrissages, dans l'ordre.
- **Signaler un problème** : en bas de page, prépare un fichier texte avec la version, les chiffres envoyés par le jeu à côté de ceux affichés, les dix dernières minutes de signes vitaux et le journal technique. Vous le relisez et l'envoyez vous-même : rien ne part tout seul. Sans pseudo, solde, lieu ni phrase secrète. Le journal reste sur ce PC (`journal.log`, 600 Ko au plus).
- **Équipe** : un code relie les consoles de vos amis. Point de rendez-vous et demande d'aide (« Secourir » ouvre la carte sur le lieu), fiche d'opération avec rôles et liste à cocher, départ synchronisé, partage du butin.
  - Les messages sont chiffrés (AES-256) avec le code d'équipe et passent par le relais public [ntfy.sh](https://ntfy.sh), qui voit votre adresse IP mais pas le contenu, et les garde 12 heures. Il n'est contacté que si vous créez ou rejoignez une équipe. `--relais https://…` utilise votre propre serveur ntfy, le même pour tous.
  - Seul ce que vous saisissez est envoyé, jamais la télémétrie. Toute personne qui a le code peut lire et écrire dans l'équipe.
- **Commerce** : meilleurs trajets selon votre soute et votre budget, où vendre et où acheter. Prix relevés par la communauté [UEX](https://uexcorp.space), téléchargés en entier quand vous cliquez, puis calculés sur ce PC.
- **Minage** (dans *Commerce*) : tapez la signature affichée par votre radar pour connaître le minerai et le nombre de roches, voyez quoi miner là où vous êtes, où vendre brut ou raffiné, et quelle raffinerie a le meilleur rendement. Les minuteries de raffinage vont dans le Pupitre. Signatures et gisements viennent des fichiers du jeu extraits par le [wiki Star Citizen](https://github.com/StarCitizenWiki/scunpacked-data) ; la console ne lit jamais votre scanner. Pour chaque minerai, les meilleurs endroits sont classés selon votre position : votre système d'abord, puis les endroits riches les plus proches. La distance aux ceintures d'astéroïdes est approximative. Chaque longue liste a sa barre de recherche, et les lieux de minage vont du plus proche au plus loin.
- **Ma soute** (dans *Minage*, désactivée par défaut) : le jeu n'envoie pas le contenu de la soute, la console peut donc le lire à l'écran. Elle ne regarde que le panneau Cargo, seulement dans une tourelle du MOLE en mode minage, et seulement si aucune autre fenêtre ne couvre le jeu. L'image reste en mémoire le temps d'être lue : elle n'est ni enregistrée ni envoyée. La console classe ensuite les raffineries par gain, rendement ou distance et indique où vendre. C'est une estimation : les frais, la durée et la qualité ne sont pas comptés. Le jeu doit faire 1440 points de haut, un nouveau chargement met environ 40 secondes à apparaître, et une valeur incertaine est affichée « ? ».
- **Fabrication** : cherchez parmi plus de 1 700 plans, voyez les matières, le temps de fabrication et les missions qui peuvent les donner, classées de la plus proche à la plus lointaine. Choisissez ce que vous voulez fabriquer, la console additionne les matières ; cliquez sur un minerai pour voir où le trouver. Les nouveaux plans se cochent seuls grâce au journal du jeu ; cochez une fois ceux que vous aviez déjà. Données extraites des fichiers du jeu par le [wiki Star Citizen](https://github.com/StarCitizenWiki/scunpacked-data).
- **Véhicules terrestres** : le jeu peut n'envoyer ni vitesse, ni carburant, ni état. La console reconnaît alors le véhicule à son siège et adapte les boutons.
- **Affichage pour OBS** : vitesse, hauteur, boucliers, coque et hydrogène pour vos directs, sans pseudo, solde ni lieu.
- **Tablette plus simple** : un QR code remplace l'adresse et le code, et l'accès peut être gardé au prochain démarrage (désactivé par défaut).
- **Journal de vol** : dans le Pupitre, chaque vol avec son trajet, sa durée et la note de l'atterrissage, exportable en CSV. A jusqu'à 1 m/s au contact, B jusqu'à 2,5, C jusqu'à 5, D au-delà, ou si la coque est touchée ou le train rentré. Il reste dans votre navigateur.
- **Réserves** : temps avant de manquer d'hydrogène, au rythme des 90 dernières secondes. Pour l'oxygène, le jeu ne transmet que celui du sang, pas la réserve de la combinaison.
- **Mode discret** : en bas de page, cache votre pseudo et votre solde sur tous les écrans, pour diffuser ou partager une capture.
- **Téléphone ou tablette** : dans le Pupitre, *Téléphone ou tablette* ouvre un accès par Wi-Fi, protégé par un code à usage unique. Fermé par défaut, et refermé à chaque arrêt de la console. L'appareil ne voit ni la phrase secrète ni la clé, et ne peut ni s'éjecter ni lancer l'autodestruction. Les échanges ne sont pas chiffrés : réservez-le à votre réseau. Au premier appui, la page passe en plein écran et garde l'écran allumé.
- **Tablette Android en USB** : ouvrez l'accès, puis cliquez sur *Relier en USB*. Il faut l'outil adb de Google (dossier `platform-tools` à côté du programme).
- **Mini-fenêtre** : le Pupitre au-dessus du jeu, dans Chrome ou Edge. Mettez le jeu en fenêtré sans bordure.
- **Carte** : lieux publics du wiki Star Citizen (à télécharger, voir plus haut). La position affichée est celle du lieu nommé par le jeu, pas des coordonnées exactes.
- **Pilote** : signes vitaux en direct. Page seule, pour un second écran ou une capture : http://127.0.0.1:8642/?bio
- **Équipement** : lu dans `Game.log`, en lecture seule et pour votre personnage uniquement. Ce journal ne fait pas partie de l'API officielle ; l'option `--sans-log` désactive cette lecture. Un retrait n'y figure pas.
- **Modèle 3D personnel** : dans le cockpit, *Charger un modèle 3D* accepte un fichier GLB, OBJ ou STL pour le vaisseau piloté. Il reste dans le navigateur, à l'adresse où vous l'avez chargé. *Retourner* corrige l'orientation. RSI propose des modèles dans son Fankit (compte requis, conditions à accepter) : https://robertsspaceindustries.com/en/fankit
- **Options cliquables** : dans le cockpit, un cadre plein se clique et envoie la commande du jeu, une seule fois par clic. Un cadre pointillé est un simple témoin. Couper réacteurs, moteurs ou IFCS demande un second clic.
- **Dégâts** : le jeu ne transmet que l'état global de la coque et les alertes, jamais la pièce touchée. Pour voir les vraies pièces abîmées, cliquez sur « Voir l'hologramme du jeu » sous le vaisseau, choisissez la fenêtre du jeu, puis tracez un rectangle autour de l'hologramme. Le navigateur redemande votre accord à chaque ouverture de la page. L'image n'est ni enregistrée ni envoyée. Jouez en plein écran fenêtré si l'image reste noire.
- **Missions** : vos contrats acceptés depuis le lancement du jeu (lus dans `Game.log`), un catalogue public, limité par défaut aux missions proposées là où vous êtes et une liste « À faire ». Accepter ou suivre un contrat se fait dans le mobiGlas.
- **Réputations** : le jeu ne les transmet pas. Notez votre rang pour savoir quelles missions vous sont ouvertes.
- **Vraies images** : photos prises en jeu par des joueurs et publiées sous licence libre (CC BY-SA, CC BY, CC0) sur le Star Citizen Wiki. L'auteur est crédité sous chaque image. Le bouton en bas de page les télécharge (240 Mo). Tout est pris d'un bloc : le wiki ne sait jamais ce que vous pilotez ou portez.
- **Sans photo libre**, le vaisseau est dessiné en hologramme original, à ses dimensions réelles.
- **Bascule** : le Cockpit s'affiche quand vous prenez les commandes, l'écran Pilote quand vous les quittez. Les autres écrans ne sont jamais quittés.


## Données
Vos données de jeu restent sur ce PC, et sur les appareils que vous reliez vous-même. La page n'est accessible que depuis cet ordinateur, sauf si vous ouvrez l'accès téléphone. La phrase secrète et la clé sont chiffrées par Windows dans `secrets.dat` (dossier `%LOCALAPPDATA%\ConsoleDeBord`, ou à côté du programme), que « Oublier » efface. Vos recherches de l'onglet Base de données partent vers starcitizen-api.com. Les téléchargements de données et de photos contactent GitHub et le wiki Star Citizen, toujours d'un bloc : ils ne révèlent jamais ce que vous pilotez ou portez. La liste de ce qui est gardé et envoyé est dans [PRIVACY.md](PRIVACY.md).

## Limites
Une commande part uniquement sur un clic : la licence du SDK interdit l'automatisation. Les schémas de `proto/` viennent du SDK officiel 5.0 (licence dans `proto/LICENSE`) et peuvent changer à chaque mise à jour du jeu.

## Depuis le code source
Windows, Python 3.12.

```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python serveur.py
.venv\Scripts\python test_serveur.py
```

Pour fabriquer l'exécutable : `pip install pyinstaller`, puis `python construire.py`. Il apparaît dans `dist/`.

## Mentions
Le code propre au projet est sous licence MIT (`LICENSE`). Elle ne couvre pas les fichiers de RSI ci-dessous, qui gardent leur propre licence.

Projet de fan non officiel et indépendant, gratuit, ni approuvé ni pris en charge par Roberts Space Industries ou Cloud Imperium Games. Star Citizen est une marque de Cloud Imperium.

- `proto/` et `gen/` : schémas du SDK Star Citizen de RSI, sous la licence `proto/LICENSE`. `gen/` est du code produit à partir de `proto/`, sans autre changement.
- Carte, missions, fiches de vaisseaux et d'équipement : tirées de StarCitizenWiki/scunpacked-data et de api.star-citizen.wiki. La source n'indique pas de licence, ces fichiers ne sont donc ni dans ce dépôt ni dans l'exécutable : la console les télécharge à votre demande (`donnees.py`).
- Photos : Star Citizen Wiki, licences CC BY-SA, CC BY ou CC0, auteur affiché sous chaque image. Seules les captures du README en montrent ; les fichiers ne sont pas dans ce dépôt.

## Questions, bugs et vie privée
Cliquez sur *Signaler un problème* en bas de page, enregistrez le rapport, puis ouvrez un ticket dans l'onglet *Issues* de ce dépôt et joignez-le. Les tickets sont publics : relisez d'abord le rapport. N'y collez jamais votre phrase secrète ni votre clé. Ne contactez pas RSI pour cet outil.
