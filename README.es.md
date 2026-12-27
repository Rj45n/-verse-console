# Verse Console (Console de bord)

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Español**

Un panel web local para Star Citizen. Lee y controla la API local oficial del juego (`GameTelemetryService`, 127.0.0.1:2942) y puede consultar starcitizen-api.com. Gratuito, no oficial, para uso personal y no comercial.

**La interfaz solo está en francés por ahora.** Los botones se citan abajo en francés, con su traducción.

## Instalación
Solo Windows.

1. Descarga `ConsoleDeBord.exe` de la [última versión](https://github.com/Rj45n/-verse-console/releases/latest) y haz doble clic. La interfaz se abre sola; **Quitter** (Salir) la detiene.
2. En el juego, ve a Options y luego a Comms, FOIP, VR & Head Tracking. Activa Game Telemetry, y Game Telemetry Actions para que funcionen los botones. Pega la frase secreta en la consola.
3. Haz clic en *Télécharger les données* (Descargar los datos, unos 200 MB, una sola vez) para tener el mapa, las misiones y las fichas de naves.

El ejecutable no está firmado, así que SmartScreen puede mostrar «Windows protegió su PC». También puedes ejecutar el código fuente o crear el ejecutable tú mismo.

Demo sin el juego: `ConsoleDeBord.exe --demo --port 8643`

## Funciones
- **Cockpit**: estado de la nave, combustible, alertas y un holograma de la nave que pilotas. Las opciones con borde continuo se pueden pulsar y envían una orden por clic. Las de borde punteado son solo indicadores. Cortar la energía, los motores o el IFCS pide un segundo clic.
- **Pupitre** (consola de mando): cifras y botones grandes según la situación (aterrizado, vuelo, quantum, combate, minería, salvamento, escaneo, a pie), revisión antes del despegue, ganancias de la sesión y temporizadores.
- **Alertas**: misil, casco, escudos, combustible, oxígeno, armisticio, llegada. Con voz en francés si la activas. Nunca envían órdenes.
- **Teléfono o tableta**: *Téléphone ou tablette* en el Pupitre abre un acceso Wi-Fi protegido por un código de un solo uso. Está cerrado por defecto y se cierra al parar la consola. El dispositivo no ve la frase secreta ni la clave, y no puede eyectarte ni activar la autodestrucción. La conexión no está cifrada: úsala solo en tu propia red.
- **Tableta Android por USB**: abre el acceso y pulsa *Relier en USB* (Conectar por USB). Hace falta la herramienta adb de Google (carpeta `platform-tools` junto al programa).
- **Miniventana**: el Pupitre sobre el juego, en Chrome o Edge. Pon el juego en ventana sin bordes.
- **Mapa**: lugares públicos de Star Citizen Wiki. Tu posición es el lugar que nombra el juego, no unas coordenadas exactas.
- **Misiones**: contratos aceptados desde que se inició el juego y un catálogo público, limitado por defecto a las misiones del lugar donde estás. Los contratos se siguen aceptando en el mobiGlas.
- **Piloto**: constantes vitales en directo y equipo puesto. Página independiente para una segunda pantalla: http://127.0.0.1:8642/?bio
- **Imágenes**: hechas en el juego por jugadores y publicadas con licencias libres en Star Citizen Wiki, con el autor acreditado. Un botón las descarga (240 MB).
- **Tu propio modelo 3D**: carga un archivo GLB, OBJ o STL para la nave que pilotas. RSI ofrece modelos en su [Fankit](https://robertsspaceindustries.com/en/fankit) (requiere cuenta y aceptar condiciones).

## Límites
- El juego solo envía el estado general del casco y las alertas, nunca la pieza dañada. Para ver los daños reales, pulsa *Voir l'hologramme du jeu* (Ver el holograma del juego) y selecciona el holograma en la ventana del juego. La imagen no se guarda ni se envía.
- El juego no envía las reputaciones. Puedes anotar tu rango.
- El equipo y los contratos se leen de `Game.log`, en solo lectura y solo para tu personaje. Este registro no forma parte de la API oficial. `--sans-log` desactiva esta lectura.
- Una orden solo se envía cuando haces clic. La licencia del SDK prohíbe la automatización.
- La API puede cambiar con cada actualización del juego.

## Datos y privacidad
Tus datos de juego se quedan en este PC y en los dispositivos que conectes tú. La página solo es accesible desde este ordenador, salvo que abras el acceso para el teléfono. Windows cifra la frase secreta y la clave en `secrets.dat` (`%LOCALAPPDATA%\ConsoleDeBord`, o junto al programa). *Oublier* (Olvidar) las borra. Las búsquedas de la pestaña *Base de données* van a starcitizen-api.com. Las descargas de datos e imágenes contactan con GitHub y Star Citizen Wiki, siempre en bloque, así que nunca revelan qué pilotas o llevas puesto.

## Desde el código fuente
Windows, Python 3.12.

```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python serveur.py
.venv\Scripts\python test_serveur.py
```

Para crear el ejecutable: `pip install pyinstaller` y luego `python construire.py`. El resultado está en `dist/`.

## Créditos y aviso legal
El código propio del proyecto tiene licencia MIT (`LICENSE`). No cubre los archivos de RSI indicados abajo, que conservan su propia licencia.

Proyecto de fans gratuito, no oficial e independiente. No está aprobado ni respaldado por Roberts Space Industries ni Cloud Imperium Games. Star Citizen es una marca de Cloud Imperium.

- `proto/` y `gen/`: esquemas del SDK de Star Citizen de RSI, bajo la licencia `proto/LICENSE`. `gen/` es código generado a partir de `proto/`, sin otros cambios.
- Mapa, misiones y fichas de naves y equipo: de StarCitizenWiki/scunpacked-data y api.star-citizen.wiki. La fuente no indica licencia, por lo que estos archivos no están en este repositorio ni en el ejecutable. La consola los descarga cuando lo pides (`donnees.py`).
- Imágenes: Star Citizen Wiki, CC BY-SA, CC BY o CC0, con el autor bajo cada imagen. No están en este repositorio.

## Preguntas, errores y privacidad
Abre un ticket en la pestaña *Issues*. No pegues nunca allí tu frase secreta ni tu clave. No contactes con RSI por esta herramienta.
