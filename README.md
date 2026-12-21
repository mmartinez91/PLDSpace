# PLD Space en foco · Manuel Martínez | Proyingel

[Visitar la web](https://mmartinez91.github.io/PLDSpace/) · [MIURA 5](https://mmartinez91.github.io/PLDSpace/#miura-5) · [Cronología](https://mmartinez91.github.io/PLDSpace/#cronologia) · [Fuentes públicas](https://mmartinez91.github.io/PLDSpace/#fuentes)

PLD Space en foco reúne las fichas de MIURA 1, MIURA 5, MIURA 9, MIURA Next, LINCE y SPARK. Explora las etapas de MIURA 5 o abre el [simulador de MIURA 1](https://mmartinez91.github.io/PLDSpace/#t=-10) para revivir el vuelo del 7 de octubre de 2023.
En el [modo cine de MIURA 1](https://mmartinez91.github.io/PLDSpace/#t=-10&cam=cine), pulsa Reproducir para alternar automáticamente entre seguimiento, motor, vistas a bordo, apogeo y aerofrenos. Una ventana sincronizada ofrece otro ángulo del mismo vehículo. Las cámaras son ilustrativas y requieren WebGL 2. Compartir conserva el instante y el modo cine.

El [banco 3D de Teruel](https://mmartinez91.github.io/PLDSpace/#banco-5) recrea el TEPREL-C con cámaras de cine, general, motor, tobera y foso. Se abre desde la sección de ensayos. La duración procede del [vídeo de PLD Space](https://www.youtube.com/watch?v=vRyZwdpsaHM), cuya portada muestra una disposición vertical. La [foto comparativa](https://www.microsiervos.com/archivo/espacio/pld-space-encendido-dos-minutos-motor-primera-etapa-miura-5.html) orienta el acabado exterior. El [vídeo de modulación publicado por la ESA](https://www.esa.int/es/media/throttle-testing-for-miura-5-rocket-engine) corresponde a otro montaje horizontal. El modelo, la sala, el foso, los efectos y las cámaras son interpretaciones visuales sin escala ni telemetría. Si falla WebGL, permanece el esquema 2D con los mismos controles.

El [archivo de ensayos de MIURA 5](https://mmartinez91.github.io/PLDSpace/#ensayos-5) reúne las campañas de propulsión, sistemas, estructuras y recuperación. El esquema interactivo reproduce la duración de 120 segundos publicada por PLD Space para un TEPREL-C individual. La geometría del banco y la llama son ilustrativas. El archivo enlaza los vídeos originales sin alojarlos.

El [simulador orbital de MIURA 5](https://mmartinez91.github.io/PLDSpace/#vuelo-5) permite girar el vehículo arrastrando, avanzar por maniobras y consultar el plano orbital. Sin WebGL 2 se muestran un perfil animado y la vista orbital interactiva. Enlaces directos a la [separación](https://mmartinez91.github.io/PLDSpace/#vuelo-5?t=157) y la [inserción](https://mmartinez91.github.io/PLDSpace/#vuelo-5?t=540).
El [modo cine de MIURA 5](https://mmartinez91.github.io/PLDSpace/#vuelo-5?cam=cine) alterna planos exteriores, motores y vistas a bordo al pulsar Reproducir. Desde la [separación](https://mmartinez91.github.io/PLDSpace/#vuelo-5?cam=cine&t=153), una ventana sincronizada muestra la otra etapa. Requiere WebGL 2.

El selector **Cámara de vuelo** sigue cada etapa o muestra la vista a bordo hacia proa o popa. Compara la separación desde [la primera etapa](https://mmartinez91.github.io/PLDSpace/#vuelo-5?view=recovery&cam=forward&t=157) y [la segunda](https://mmartinez91.github.io/PLDSpace/#vuelo-5?cam=aft&t=157). Las cámaras son virtuales. La vista automática sigue la carga útil tras su liberación y [Seguimiento E2](https://mmartinez91.github.io/PLDSpace/#vuelo-5?cam=track&t=600) mantiene la etapa en cuadro.
El botón **Recuperación** permite seguir la primera etapa desde la separación y volver al vuelo orbital en el mismo instante. Prueba la [reentrada](https://mmartinez91.github.io/PLDSpace/#vuelo-5?view=recovery&t=428), los [paracaídas](https://mmartinez91.github.io/PLDSpace/#vuelo-5?view=recovery&t=545) o el [amerizaje](https://mmartinez91.github.io/PLDSpace/#vuelo-5?view=recovery&t=611). El [ensayo de PLD Space en 2019](https://www.pldspace.com/en/news/successful-drop-test-of-the-demonstrator-of-the-first-stage-of-miura-5.html) y el [vídeo de la ESA](https://www.esa.int/ESA_Multimedia/Videos/2019/04/Reusability_Drop_test_of_microlauncher_s_demonstration_first_stage) documentan un demostrador lanzado desde un helicóptero. La trayectoria, el calentamiento, las velas y la flotación son ilustrativos. Se acelera el izado al remolcador y se omite la intervención subacuática. [PLD Space ha estudiado otras opciones](https://www.pldspace.com/news/pld-space-completa-proyecto-flpp-lpsr2-esa-avanzar-recuperacion-primera-etapa-miura5.html).

En la vista 3D de MIURA 5, el arrastre horizontal mueve la cámara alrededor del conjunto. La vista Satélite combina NASA Earth Observatory, EOxCloudless (2016) y una escena Sentinel-2C de Kourou del 7 de octubre de 2026. La malla local usa Copernicus DEM GLO-30, con nivelación de la plataforma y el acceso. La vegetación, las instalaciones y las nubes volumétricas son ilustrativas. Consulta las [fuentes, licencias y transformaciones](miura1-web/public/textures/README.md#miura-5--imágenes-satelitales).

La [ficha de PLD Space](https://www.pldspace.com/miura-5.html) documenta las dimensiones generales y los motores. El modelo propio, la cofia, la carga, los tiempos y la trayectoria son ilustrativos. El [perfil de vuelo](miura1-web/src/utils/orbitalFlight.js) interpola la altitud con curvas de Hermite e integra la velocidad angular. La órbita circular de 500 km es un supuesto del escenario, con velocidad radial nula y tangencial de 7,617 km/s al corte. No reproduce telemetría ni predice la misión inaugural.


**Este proyecto es obra de un fan de PLD Space, externo a la compañía.** Lo desarrolla Manuel Martínez (Proyingel) de forma independiente, sin afiliación, patrocinio ni aprobación oficial de PLD Space.

## Criterio editorial y OSINT

Cada ficha enlaza publicaciones de acceso público. Las especificaciones de diseño, las previsiones de calendario y los resultados de vuelos se identifican por separado. Las ilustraciones del archivo son originales y conceptuales. La escala no es comparable entre las fichas.

La revisión es manual. Para añadir un dato, registra el documento original en [projects.js](miura1-web/src/data/projects.js), vincúlalo al apartado correspondiente y actualiza la fecha de revisión. Si dos previsiones difieren, indica su fecha y procedencia. Las pruebas validan las referencias internas. La vigencia del contenido requiere comprobar las fuentes.

## Explora el vuelo de MIURA 1

Sigue al cohete desde la rampa, cambia de cámara y compara la vista local con el mapa del golfo de Cádiz. Puedes pausar el vuelo con la barra espaciadora, retroceder o avanzar con las flechas y compartir un instante con un enlace como `#t=220` para ver los aerofrenos.

[PLD Space](https://www.pldspace.com/miura-1.html) publicó un apogeo de **46 km** y una duración de **306 segundos**. La [ponencia A-11, página 30](https://airdrive.eventsair.com/eventsairwesteuprod/production-atpi-public/fb73eb70879540d7ad5ca763da56cf73#page=30) describe el uso de aerofrenos y la apertura del paracaídas de frenado. La trayectoria intermedia, la orientación, la plataforma y los tiempos de despliegue son aproximaciones visuales. Los [criterios de reconstrucción](docs/flight-reconstruction.md) explican el modelo y sus límites.

En la [vista del amerizaje](https://mmartinez91.github.io/PLDSpace/#t=306&cam=cine), pulsa **Ver hundimiento**. El epílogo representa una posible inmersión completa en tiempo comprimido. El grado y la duración reales del hundimiento se desconocen.

El [vídeo del primer vuelo de PLD Space](https://www.pldspace.com/en/miura-1.html) y las [fotografías del despegue](https://www.pldspace.com/clon-of-first-launch-6102025053027423) sirvieron de referencia para modelar la plataforma elevada, el mástil inclinado, las barandillas amarillas, la tobera y el acabado de MIURA 1. Los modelos y las texturas del vehículo y la rampa son propios. La distribución del recinto, el paisaje costero, los umbilicales, la luz y el humo son interpretaciones visuales. No se redistribuyen los vídeos ni las fotos.

## Cómo se hizo

El proyecto se desarrolló mediante **Vibe Coding**. A partir de instrucciones en lenguaje natural, se usaron asistentes de inteligencia artificial para escribir y revisar código, ajustar la animación y preparar pruebas. Las decisiones sobre el vuelo se contrastan con fuentes públicas y se documentan las hipótesis.

La aplicación usa React, Vite, Three.js y React Three Fiber. Con Node.js 24 y npm, ejecuta desde la raíz del repositorio

```sh
cd miura1-web
npm ci
npm run dev
```

Abre la dirección que muestra Vite. El archivo funciona sin WebGL y la recreación de MIURA 1 ofrece una vista 2D si WebGL 2 no está disponible. La [guía de desarrollo](miura1-web/README.md) explica los controles, la compilación, ESLint y las pruebas con Node y Playwright.

## Licencia y créditos

El código original del proyecto se publica bajo la [licencia MIT](LICENSE). Los modelos, imágenes, documentos y marcas de terceros quedan fuera de esa licencia.

| Recurso | Procedencia y condiciones |
| --- | --- |
| Vehículo, torre y pintura | Geometrías y textura propias generadas en Three.js y Canvas. El código está bajo MIT. Los rótulos son una interpretación visual. |
| `MIURA1_Payload_Users_Guide.pdf` | Guía técnica de PLD Space, versión 1.3. Documento de referencia externo al código. No se ha identificado una licencia de redistribución. |
| `iberia.jpg` | NASA Earth Observatory, Blue Marble, mediante NASA GIBS. [Fuente y condiciones de uso](https://www.nasa.gov/nasa-brand-center/images-and-media/). |
| Ortofotos y mosaicos IGN en WebP | © Instituto Geográfico Nacional de España y productores colaboradores. Recortes del servicio PNOA / Sentinel-2 convertidos a WebP. [Licencia IGN compatible con CC BY 4.0](https://www.ign.es/web/politica-datos). |
| MIURA 1 · Costa y relieve | Sentinel-2B (2025), Copernicus DEM GLO-30, IGN y NOAA ETOPO 2022. [Procesado, créditos y licencias](miura1-web/public/textures/README.md). |
| React, React DOM, Three.js, React Three Fiber y Drei | Dependencias directas de la aplicación con licencia MIT. Cada biblioteca conserva sus propios avisos de autoría. |

Consulta los [créditos cartográficos](miura1-web/public/textures/README.md) para conocer las capas, los recortes y las transformaciones. Los nombres PLD Space y MIURA 1 se utilizan para identificar la misión.

## Modelos y referencias visuales

La aplicación construye el [fuselaje y las aletas](miura1-web/src/utils/vehicleGeometry.js), la [pintura envolvente](miura1-web/src/utils/vehiclePaint.js) y la [torre](miura1-web/src/components/LaunchTower.jsx) en el navegador. Las [fotografías de la rampa](https://danielmarin.naukas.com/2023/10/07/la-empresa-espanola-pld-space-hace-historia-con-el-primer-lanzamiento-del-miura-1/) sirvieron como referencia visual. Las dimensiones de detalle y la tipografía son aproximadas.

Se retiraron cuatro archivos STL antiguos cuya autoría y licencia no se habían podido verificar. El diseño [1:100 Miura 1 de Romax16](https://cults3d.com/es/modelo-3d/variado/1-100-miura-1) figura en Cults3D como CC BY-NC-SA con el distintivo «No IA». No se ha establecido que sea el origen de esos archivos. La versión actual no usa ese diseño ni distribuye STL.

## GitHub Pages

La web está preparada para la ruta `/PLDSpace/`. El flujo [MIURA 1](.github/workflows/ci.yml) comprueba la compilación en esa ruta. Cada publicación es manual.

El despliegue usa solo `miura1-web/dist/`. El PDF de referencia y el historial de Git quedan fuera de la web. Los commits antiguos del repositorio siguen conteniendo los STL retirados.

1. En **Settings → Pages**, selecciona **GitHub Actions** como origen.
2. En **Actions → MIURA 1 → Run workflow**, selecciona `main` y activa **Publicar la web verificada en GitHub Pages**.
3. Tras superar las pruebas, el trabajo `deploy` mostrará la dirección de la web.

### Referencias visuales de ELM-Diamant

El [vídeo de enero de 2026 de PLD Space](https://www.youtube.com/watch?v=Z7H-mxDOEHg&t=946s)
y la [fotografía aérea de las obras](https://www.pldspace.com/en/news/pld-space-increases-investment-in-its-launch-complex-at-the-guiana-space-centre-csg-to-35-million-euros.html)
muestran los movimientos de tierra y el entorno forestal.
La [vista conceptual del complejo](https://cdn.futura-sciences.com/sources/images/CSG_Diamant_Miura5_PLDspace_01.jpg)
orienta el aspecto del mástil, el soporte, la nave y los pórticos.
[PLD Space documenta la integración de los equipos de tierra](https://www.pldspace.com/en/news/pld-space-begins-system-level-testing-of-miura5-with-three-vehicles-manufactured-and-expanded-industrial-capabilities.html).
La geometría, las distancias, la animación del soporte y el escape son ilustrativos.
Las fotografías y el vídeo se enlazan como referencias y no se distribuyen en la web.

### MIURA 5 · Acabados y vista Motores

El selector **Motores** acerca la cámara a las cinco toberas de la primera etapa y
sigue el motor de vacío después de la separación. Se puede girar con el ratón o el dedo.
La [ficha del vehículo](https://www.pldspace.com/miura-5.html), las
[fotografías de integración de PLD Space](https://www.pldspace.com/en/news/pld-space-begins-system-level-testing-of-miura5-with-three-vehicles-manufactured-and-expanded-industrial-capabilities.html)
y el [ensayo de calificación del TEPREL-C](https://www.youtube.com/watch?v=vRyZwdpsaHM&t=30s)
sirvieron como referencias visuales. Los materiales, la rotulación y el escape se
generan en el navegador. El ensayo corresponde a un motor en banco. La apariencia
del conjunto en vuelo y del escape en vacío es ilustrativa.

### MIURA 5 · Maniobras

El menú **Maniobras** reproduce la separación, la apertura de la cofia, la liberación
del satélite o el despliegue solar desde unos segundos antes, a la velocidad elegida.
[PLD Space documenta las campañas de ensayo de separación y cofia](https://www.pldspace.com/news/pld-space-inicia-fase-ensayos-miura5-nivel-sistema-con-tres-vehiculos-fabricados-y-nuevas-capacidades-industriales.html).
Los tiempos y movimientos relativos son supuestos de animación. El satélite ficticio
se estabiliza y extiende dos alas articuladas. Las referencias de secuencia son
[Sentinel-2](https://www.esa.int/esatv/Videos/2015/06/Solar_array_deployment)
y [Sentinel-1B](https://www.esa.int/Applications/Observing_the_Earth/Sentinel-1B_spreads_its_wings)
de la ESA, sin vinculación con la carga de MIURA 5.
