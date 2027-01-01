# Verse Console (Console de bord)

[English](README.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Español**

**La segunda pantalla de tu nave.** Verse Console lleva tu cabina de Star Citizen a otro monitor, una tableta o tu teléfono: escudos, combustible y constantes vitales en directo, un mapa que te sigue, misiones cercanas y botones grandes que actúan en el juego.

**[Descargar para Windows](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe)** (un solo archivo, sin instalación, gratis)

![Cabina con el holograma de la nave](captures/cockpit.png)

![Modos de juego en los mandos, aquí Minería](captures/modes.png)

| Mandos | Piloto |
|---|---|
| ![Mandos](captures/pupitre.png) | ![Piloto](captures/pilote.png) |
| **Mapa** | **Misiones** |
| ![Mapa](captures/carte.png) | ![Misiones](captures/missions.png) |
| **Equipo** | **Comercio** |
| ![Equipo](captures/equipe.png) | ![Comercio](captures/commerce.png) |
| **Teléfono o tableta** | **Vista para OBS** |
| ![Teléfono o tableta](captures/tablette.png) | ![Vista para OBS](captures/obs.png) |
| **Minería** | **Vender y refinar** |
| ![Minería](captures/minage.png) | ![Vender y refinar](captures/raffinage.png) |
| **Modo experto** | **Transporte** |
| ![Modo experto](captures/expert.png) | ![Transporte](captures/transport.png) |

![Una torreta de minería de la MOLE en los mandos](captures/tourelle.png)

![Bodega y mejores refinerías](captures/soute.png)

![Sesiones anteriores](captures/sessions.png)

![Planos](captures/plans.png)

![Alertas](captures/alertes.png)

![Historial](captures/historique.png)

![Compras](captures/achats.png)

![Ordenar la pantalla](captures/rangement.png)

<sub>Capturas del modo demo, con datos de ejemplo e interfaz en inglés. Imágenes de Star Citizen Wiki, recortadas por la interfaz: nave de [Weehamster](https://starcitizen.tools/File:Cutlass_Black_in_space_-_Above.jpg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), equipo de [LordMcKay](https://starcitizen.tools/File:OverlordSetGilded.png) (CC0), [Elto](https://starcitizen.tools/File:Survivalist_heavy_helmet_gold.png) y Weehamster ([1](https://starcitizen.tools/File:Beacon_US_Base_-_SCT_BG.jpg), [2](https://starcitizen.tools/File:CSP-68H_Backpack.png)) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Las capturas de la cabina y del piloto se comparten bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).</sub>

## Por qué te gustará
- **Sigue lo que haces.** Aterrizado, en quantum, en combate, minando o a pie: las cifras y los botones cambian solos. O elige tu modo de juego: combate, minería, transporte, salvamento o exploración.
- **Te avisa a tiempo.** Misil, escudos caídos, poco oxígeno o combustible: en pantalla y en voz alta si quieres.
- **Toma los colores de tu nave.** Ámbar para Drake, cian para Crusader, verde para Anvil, con un holograma de la nave que pilotas.
- **También se juega en equipo.** Un código conecta las consolas de tus amigos: punto de encuentro, petición de ayuda, lista de tareas, cuenta atrás común y reparto del botín.
- **Habla tu idioma.** Español, inglés, francés o alemán, según los ajustes del juego.
- **Tú tienes el control.** Usa la API local oficial del juego, tu telemetría se queda en casa y nada se envía al juego sin tu clic.

Gratuito y no oficial, para uso personal y no comercial. Lee `GameTelemetryService` (127.0.0.1:2942) y puede consultar starcitizen-api.com.

## Novedades
- **1.15.1**: Si el juego crea una nueva frase secreta, la consola la recoge sola. Modos quantum, escaneo, minería y recuperación: un segundo clic sale del modo, y el botón quantum aparece en todos los modos de vuelo. Nuevo botón *HUD avanzado*.
- **1.15.0**: La consola se integra en Windows. Un icono junto al reloj para abrirla, actualizarla o salir. Puede abrirse al iniciar el juego, volver a abrirse en tu segunda pantalla y responder a atajos de teclado mientras juegas. Una guía de inicio en cuatro pasos con marcas y un botón *Examinar* para la carpeta del juego.
- **1.14.2**: Ya puedes elegir la carpeta del juego: haz clic en el botón de conexión, arriba a la izquierda, y luego en *Carpeta del juego*. Una unidad averiada o desconectada ya no impide que la consola arranque.
- **1.14.1**: El oxígeno se llama ahora oxígeno en sangre: el juego no envía la reserva del traje. Un valor que el juego no envía se muestra como «–» en todas las pantallas, nunca como 0 %. Nuevo botón *Informar de un problema*: prepara un informe sin datos personales, que revisas y envías tú.
- **1.14.0**: Mi bodega: en una torreta de la MOLE, la consola puede leer el panel Cargo en tu pantalla (minerales, calidad, cantidad), y luego comparar refinerías y estimar cuánto vale la carga. Cada sesión de juego se guarda con el dinero, las naves, los minerales y su desarrollo, y las más antiguas se reconstruyen con los registros del juego. La herramienta Minería también muestra qué minerales comparten la misma roca, y un aviso indica cuándo el juego deja de enviar datos.
- **1.13.3**: Las torretas de minería, como las de la MOLE, tienen sus propios botones en los mandos: láser, módulos, escaneo y ping de radar. La herramienta Minería se abre ahí sola.
- **1.13.1**: Las listas largas tienen un buscador, y los lugares de minería se ordenan del más cercano al más lejano. La minería parte de donde estás, o de tu último lugar conocido cuando el juego está en el menú.
- **1.13.0**: En Fabricación y Minería, cada mineral indica dónde encontrarlo: los mejores lugares, empezando por los más cercanos a tu personaje. El panel de mandos ofrece modos de juego: combate, minería, transporte, salvamento o exploración, en nave y a pie. Los botones, las cifras y las herramientas se adaptan.
- **1.12.0**: La consola ya puede actualizarse sola. Si aceptas, busca una nueva versión al iniciarse, comprueba el archivo, lo instala y se reinicia. Ya no hace falta pulsar Salir antes: una versión más nueva cierra la antigua y ocupa su lugar.
- **1.11.0**: Nuevo modo experto en los mandos: todos los sistemas de la nave, los escudos cara por cara y las armas en un solo panel, con botones grandes de encendido para la nave, los propulsores, las armas y los escudos.
- **1.10.0**: Nueva pantalla Fabricación. Busca un plano y mira las misiones que pueden darlo, de la más cercana a la más lejana, con el lugar, la distancia y los saltos. Los títulos de las misiones siguen el idioma de tu juego.
- **1.9.4**: Fotos de 10 modelos más: Constellation Taurus, Vanguard Harbinger y Sentinel, Idris-M, M50, Lynx, MTC, Cyclone MT, Storm y Storm AA. El botón al final de la página las descarga.
- **1.9.3**: Vehículos terrestres: la Cabina se abre sola y muestra tu vehículo, aunque el juego solo envíe su nombre. ¿No hay imagen de tu nave? Añade tu propia foto, la tableta también la muestra.
- **1.9.2**: Torretas, tras probarlas en el juego: los ajustes de la mira aparecen en gris en modo navegación, donde el juego los ignora. Los Mandos se abren solos al entrar en una torreta. Botón «Mira única» renombrado. Una página abierta se recarga sola tras una actualización.
- **1.9.1**: Torretas: los Mandos reconocen tu torreta y muestran escudos, casco, armas listas y ajustes de la mira. Ha desaparecido la falsa alerta de hidrógeno bajo en la torreta.
- **1.9.0**: Paneles que se pueden mover y ocultar, aviso opcional de nuevas versiones y ayuda para activar Game Telemetry.
- **1.8.0**: Compras: dónde comprar naves, armas, armaduras, componentes y otros artículos, dónde alquilar naves y qué puedes pagar.
- **1.7.0**: Historial de tus muertes, con el minuto anterior a cada una, y de tus naves: tiempo a bordo, tiempo en vuelo, saltos y pérdidas.
- **1.6.0**: Alertas ajustables: voz, sonido, ambos, solo pantalla o nada para cada una, con tus propios niveles, un botón de prueba y repetición de las alertas graves. Los temporizadores terminados suenan ahora aunque la voz esté desactivada.
- **1.5.0**: Planos de fabricación: materiales, tiempo y misiones que pueden dar cada uno, con la lista de materiales por reunir. Los planos nuevos se marcan en cuanto el juego los anuncia. La consola avisa ahora si el juego sigue conectado pero deja de enviar datos.
- **1.4.0**: Minería: identifica un yacimiento por su firma de radar, minerales por lugar, precios en bruto y refinado, mejor refinería y temporizadores de refinado. Vehículos terrestres reconocidos por su asiento. Consejo sobre la visión nocturna, y modo de disparo oculto en navegación, donde no tiene efecto.
- **1.3.1**: La página ya no se congela si se corta la conexión: lo indica y se reconecta sola. Puesto de piloto reconocido en cuanto te sientas.
- **1.3.0**: Pantalla Equipo; rutas y precios de comercio; vista para OBS; código QR, acceso conservado opcional y ayuda de conexión para la tableta.
- **1.2.0**: Registro técnico, diario de vuelo, botones a tu gusto, reservas, modo discreto; pantalla completa y siempre encendida en tabletas; botones de modo acoplado y navegación corregidos.
- **1.1.0 a 1.1.2**: Interfaz en español, inglés, francés y alemán, según el idioma del juego; textos de la cabina ya no se cortan.
- **1.0.0**: Primera versión.

Todas las descargas están en la [página de versiones](https://github.com/Rj45n/-verse-console/releases).

## Instalación
Solo Windows.

1. Descarga `ConsoleDeBord.exe` de la [última versión](https://github.com/Rj45n/-verse-console/releases/latest/download/ConsoleDeBord.exe) y haz doble clic. La interfaz se abre sola; **Salir** la detiene.
2. En el juego, ve a Options y luego a Comms, FOIP, VR & Head Tracking. Activa Game Telemetry, y Game Telemetry Actions para que funcionen los botones. Pega la frase secreta en la consola.
3. Haz clic en *Descargar los datos* (unos 200 MB, una sola vez) para tener el mapa, las misiones y las fichas de naves.

El ejecutable no está firmado, así que SmartScreen puede mostrar «Windows protegió su PC». También puedes ejecutar el código fuente o crear el ejecutable tú mismo.

Demo sin el juego: `ConsoleDeBord.exe --demo --port 8643`

## Funciones
- **Cabina**: estado de la nave, combustible, alertas y un holograma de la nave que pilotas. Las opciones con borde continuo se pueden pulsar y envían una orden por clic. Las de borde punteado son solo indicadores. Cortar la energía, los motores o el IFCS pide un segundo clic.
- **Windows y atajos**: al final de la página. Al principio todo está desactivado, salvo volver a abrir la ventana en el mismo lugar. Los atajos cambian de pantalla, muestran la consola o piden ayuda a tu equipo; nunca pulsan una tecla en el juego. La petición de ayuda avisa a tu equipo sin dar tu posición; después escribes dónde estás.
- **Mandos**: cifras y botones grandes según la situación (aterrizado, vuelo, quantum, combate, minería, salvamento, escaneo, torreta, a pie), revisión antes del despegue, ganancias de la sesión y temporizadores.
- **Modos de juego**: en la parte superior de los mandos, elige lo que has venido a hacer. Vale en nave y a pie, y cada dispositivo guarda su elección. *Combate*: escudos cara por cara, armas y, a pie, las armas y plumas médicas que llevas. *Minería*: firma del radar, dónde encontrar el mineral y qué minar aquí. *Transporte*: contratos en curso, rutas rentables y zona de carga. *Salvamento*: dónde vender al mejor precio. *Exploración*: combustible, escaneo y estaciones más cercanas. *Automático* sigue a la nave por sí solo.
- **Modo experto**: en los mandos, un panel para la energía de la nave. Mira qué sistemas están encendidos o en alerta, los escudos cara por cara y las armas, y enciende o apaga la nave, los propulsores, las armas y los escudos. El juego aún no comunica el reparto de energía entre los módulos.
- **Alertas**: misil, casco, escudos, combustible, oxígeno, armisticio, llegada. Con voz si la activas. Nunca envían órdenes. Elige para cada una: voz, sonido, solo pantalla o nada, y ajusta el nivel de diez de ellas. Las alertas graves pueden repetirse.
- **Historial**: cada muerte con su lugar, su causa probable y el último minuto en curvas (casco, escudos, salud, oxígeno, velocidad), y para cada nave el tiempo a bordo, el tiempo en vuelo, los saltos y las pérdidas. Las muertes y pérdidas más antiguas se leen del registro del juego. El juego no da la causa de una muerte: la consola la deduce. Todo se queda en tu PC, sin los nombres de otros jugadores.
- **Sesiones anteriores**: en los mandos, cada sesión con su resultado, el tiempo en vuelo, las naves, los minerales, los contratos, las muertes y su desarrollo, exportable en CSV. Una sesión termina tras media hora sin jugar. Las sesiones jugadas sin la consola se reconstruyen con los registros que guarda el juego, sin el dinero ganado, los minerales ni el tiempo a bordo. Todo se queda en tu PC (`donnees/sessions.db`), sin tu saldo ni los nombres de otros jugadores.
- **Compras**: dónde comprar unos 3.000 artículos (naves, armas, armaduras, componentes, equipo de minería, ropa) y dónde alquilar naves, primero el lugar más barato. Filtra por sección, por sistema o por lo que puedes pagar. Los precios los registran jugadores en UEX, con su antigüedad. La lista completa se descarga al hacer clic: tus búsquedas y tu saldo nunca salen de tu PC.
- **Tu disposición**: mueve los paneles de la Cabina y de los Mandos arrastrándolos o con flechas, cámbialos de columna u ocúltalos. Cada dispositivo guarda la suya.
- **Nuevas versiones**: si aceptas, la consola pide a GitHub el último número de versión al iniciarse (una vez por hora como máximo), instala la nueva versión y se reinicia. Nunca lo hace en plena sesión: aparece un botón en su lugar. El archivo debe venir de esta página, tener la huella SHA-256 indicada por GitHub y arrancar bien en la prueba; si no, no se reemplaza nada. También puedes elegir solo recibir avisos, o nada.
- **Puesta en marcha más sencilla**: con el juego cerrado, un clic activa Game Telemetry en los ajustes del juego, tras guardar una copia del archivo anterior junto a los datos de la consola. Otro clic usa la frase secreta del juego sin copiarla a mano. Esa copia contiene la frase secreta: no la compartas.
- **Pedir ayuda**: en Mandos, copia un mensaje con tu lugar, tu salud y el estado de la nave. Lo pegas tú, por ejemplo en Discord: la consola no envía nada.
- **Botones a tu gusto**: *Editar los botones* ordena, quita o añade cualquier orden del juego, según la situación. El ajuste se queda en el dispositivo.
- **Cronología**: alertas, llegadas y aterrizajes, en orden.
- **Informar de un problema**: al final de la página, prepara un archivo de texto con la versión, las cifras que envía el juego junto a las que se muestran, los últimos diez minutos de signos vitales y el registro técnico. Lo revisas y lo envías tú: nada sale solo. Sin alias, saldo, lugar ni frase secreta. El registro se queda en este PC (`journal.log`, 600 KB como máximo).
- **Equipo**: un código une las consolas de tus amigos. Punto de encuentro y petición de ayuda («Socorrer» abre el mapa en el lugar), hoja de operación con roles y lista, salida sincronizada, reparto del botín.
  - Los mensajes se cifran (AES-256) con el código del equipo y pasan por el relé público [ntfy.sh](https://ntfy.sh), que ve tu dirección IP pero no el contenido, y los guarda 12 horas. Solo se contacta si creas un equipo o te unes a uno. `--relais https://…` usa tu propio servidor ntfy, el mismo para todos.
  - Solo se envía lo que escribes, nunca la telemetría. Quien tenga el código puede leer y escribir en el equipo.
- **Comercio**: mejores rutas según tu bodega y presupuesto, dónde vender y dónde comprar. Precios de la comunidad [UEX](https://uexcorp.space), descargados enteros al hacer clic y calculados en este PC.
- **Minería** (en *Comercio*): escribe la firma que muestra tu radar para saber el mineral y el número de rocas, mira qué se puede minar donde estás, dónde vender en bruto o refinado y qué refinería rinde más. Los temporizadores de refinado van a los mandos. Las firmas y los yacimientos vienen de los archivos del juego extraídos por la [wiki de Star Citizen](https://github.com/StarCitizenWiki/scunpacked-data); la consola nunca lee tu escáner. Para cada mineral, los mejores lugares se ordenan según tu posición: primero tu sistema, luego los lugares ricos más cercanos. La distancia a los cinturones de asteroides es aproximada. Cada lista larga tiene su buscador, y los lugares de minería van del más cercano al más lejano.
- **Mi bodega** (en *Minería*, desactivada por defecto): el juego no envía el contenido de la bodega, así que la consola puede leerlo en la pantalla. Solo mira el panel Cargo, solo en una torreta de la MOLE en modo minería y solo si ninguna otra ventana tapa el juego. La imagen permanece en memoria mientras se lee: no se guarda ni se envía. Después ordena las refinerías por ganancia, rendimiento o distancia e indica dónde vender. Es una estimación: no cuenta los costes, la duración ni la calidad. El juego debe tener 1440 píxeles de alto, una carga nueva tarda unos 40 segundos en aparecer y un valor dudoso se muestra como «?».
- **Fabricación**: busca entre más de 1700 planos de fabricación y mira los materiales, el tiempo y las misiones que pueden darlos, ordenadas de la más cercana a la más lejana. Elige lo que quieres fabricar y la consola suma los materiales; haz clic en un mineral para ver dónde encontrarlo. Los planos nuevos se marcan solos gracias al registro del juego; marca una vez los que ya tenías. Datos extraídos de los archivos del juego por la [wiki de Star Citizen](https://github.com/StarCitizenWiki/scunpacked-data).
- **Vehículos terrestres**: el juego puede no enviar velocidad, combustible ni estado. La consola reconoce entonces el vehículo por su asiento y adapta los botones.
- **Vista para OBS**: velocidad, altura, escudos, casco e hidrógeno para tus directos, sin alias, saldo ni ubicación.
- **Tableta más fácil**: un código QR sustituye a la dirección y al código, y el acceso puede conservarse para el próximo arranque (desactivado por defecto).
- **Diario de vuelo**: en Mandos, cada vuelo con su trayecto, duración y nota de aterrizaje, exportable en CSV. A hasta 1 m/s en el contacto, B hasta 2,5, C hasta 5, D por encima, o si el casco sufre daños o el tren está recogido. Se queda en tu navegador.
- **Reservas**: tiempo antes de quedarte sin hidrógeno, al ritmo de los últimos 90 segundos. Del oxígeno, el juego solo envía el nivel en sangre, no la reserva del traje.
- **Modo discreto**: al final de la página, oculta tu alias y tu saldo en todas las pantallas, para emitir o compartir capturas.
- **Teléfono o tableta**: *Teléfono o tableta* en Mandos abre un acceso Wi-Fi protegido por un código de un solo uso. Está cerrado por defecto y se cierra al parar la consola. El dispositivo no ve la frase secreta ni la clave, y no puede eyectarte ni activar la autodestrucción. La conexión no está cifrada: úsala solo en tu propia red. Al primer toque, la página pasa a pantalla completa y mantiene la pantalla encendida.
- **Tableta Android por USB**: abre el acceso y pulsa *Conectar por USB*. Hace falta la herramienta adb de Google (carpeta `platform-tools` junto al programa).
- **Miniventana**: los mandos sobre el juego, en Chrome o Edge. Pon el juego en ventana sin bordes.
- **Mapa**: lugares públicos de Star Citizen Wiki. Tu posición es el lugar que nombra el juego, no unas coordenadas exactas.
- **Misiones**: contratos aceptados desde que se inició el juego y un catálogo público, limitado por defecto a las misiones del lugar donde estás. Los contratos se siguen aceptando en el mobiGlas.
- **Piloto**: constantes vitales en directo y equipo puesto. Página independiente para una segunda pantalla: http://127.0.0.1:8642/?bio
- **Imágenes**: hechas en el juego por jugadores y publicadas con licencias libres en Star Citizen Wiki, con el autor acreditado. Un botón las descarga (240 MB).
- **Tu propio modelo 3D**: carga un archivo GLB, OBJ o STL para la nave que pilotas. RSI ofrece modelos en su [Fankit](https://robertsspaceindustries.com/en/fankit) (requiere cuenta y aceptar condiciones).

- **Idioma**: se lee en el `user.cfg` del juego, que nunca se modifica. También puedes elegirlo al final de la página. Los nombres de misiones y lugares siguen en inglés.

## Límites
- El juego solo envía el estado general del casco y las alertas, nunca la pieza dañada. Para ver los daños reales, pulsa *Ver el holograma del juego* y selecciona el holograma en la ventana del juego. La imagen no se guarda ni se envía.
- El juego no envía las reputaciones. Puedes anotar tu rango.
- El equipo y los contratos se leen de `Game.log`, en solo lectura y solo para tu personaje. Este registro no forma parte de la API oficial. `--sans-log` desactiva esta lectura.
- Una orden solo se envía cuando haces clic. La licencia del SDK prohíbe la automatización.
- La API puede cambiar con cada actualización del juego.

## Datos y privacidad
Tus datos de juego se quedan en este PC y en los dispositivos que conectes tú. La página solo es accesible desde este ordenador, salvo que abras el acceso para el teléfono. Windows cifra la frase secreta y la clave en `secrets.dat` (`%LOCALAPPDATA%\ConsoleDeBord`, o junto al programa). *Olvidar* las borra. Las búsquedas de la pestaña *Base de datos* van a starcitizen-api.com. Las descargas de datos e imágenes contactan con GitHub y Star Citizen Wiki, siempre en bloque, así que nunca revelan qué pilotas o llevas puesto. La lista de lo que se guarda y se envía está en [PRIVACY.md](PRIVACY.md) (inglés, francés).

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
- Imágenes: Star Citizen Wiki, CC BY-SA, CC BY o CC0, con el autor bajo cada imagen. Solo las capturas del README muestran algunas; los archivos no están en este repositorio.

## Preguntas, errores y privacidad
Haz clic en *Informar de un problema* al final de la página, guarda el informe, abre un ticket en la pestaña *Issues* y adjúntalo. Los tickets son públicos: revisa antes el informe. No pegues nunca allí tu frase secreta ni tu clave. No contactes con RSI por esta herramienta.
