# MIURA 1 · La noche que miramos arriba

Una recreación interactiva en 3D del vuelo del 7 de octubre de 2023 desde El Arenosillo, Huelva, hasta el Atlántico.

**Este proyecto es obra de un fan de PLD Space, externo a la compañía.** Lo desarrolla Manuel Martínez (Proyingel) de forma independiente, sin afiliación, patrocinio ni aprobación oficial de PLD Space.

## Explora el vuelo

Sigue al cohete desde la rampa, cambia de cámara y compara la vista local con el mapa del golfo de Cádiz. Puedes pausar el vuelo con la barra espaciadora, retroceder o avanzar con las flechas y compartir un instante con un enlace como `#t=220` para ver los aerofrenos.

[PLD Space](https://www.pldspace.com/miura-1.html) publicó un apogeo de **46 km** y una duración de **306 segundos**. La [ponencia A-11, página 30](https://airdrive.eventsair.com/eventsairwesteuprod/production-atpi-public/fb73eb70879540d7ad5ca763da56cf73#page=30) describe el uso de aerofrenos y la apertura del paracaídas de frenado. La trayectoria intermedia, la orientación, la plataforma y los tiempos de despliegue son aproximaciones visuales. Los [criterios de reconstrucción](docs/flight-reconstruction.md) explican el modelo y sus límites.

## Cómo se hizo

El proyecto se desarrolló mediante **Vibe Coding**. A partir de instrucciones en lenguaje natural, se usaron asistentes de inteligencia artificial para escribir y revisar código, ajustar la animación y preparar pruebas. Las decisiones sobre el vuelo se contrastan con fuentes públicas y se documentan las hipótesis.

La aplicación usa React, Vite, Three.js y React Three Fiber. Con Node.js 24 y npm, ejecuta desde la raíz del repositorio

```sh
cd miura1-web
npm ci
npm run dev
```

Abre la dirección local que muestra Vite en un navegador con WebGL 2. La [guía de desarrollo](miura1-web/README.md) explica los controles, la compilación, ESLint y las pruebas con Node y Playwright.

## Licencia y créditos

El código original del proyecto se publica bajo la [licencia MIT](LICENSE). Los modelos, imágenes, documentos y marcas de terceros quedan fuera de esa licencia.

| Recurso | Procedencia y condiciones |
| --- | --- |
| Vehículo, torre y pintura | Geometrías y textura propias generadas en Three.js y Canvas. El código está bajo MIT. Los rótulos son una interpretación visual. |
| `MIURA1_Payload_Users_Guide.pdf` | Guía técnica de PLD Space, versión 1.3. Documento de referencia externo al código. No se ha identificado una licencia de redistribución. |
| `iberia.jpg` | NASA Earth Observatory, Blue Marble, mediante NASA GIBS. [Fuente y condiciones de uso](https://www.nasa.gov/nasa-brand-center/images-and-media/). |
| Capas de detalle en WebP | © Instituto Geográfico Nacional de España y productores colaboradores. Recortes del servicio PNOA / Sentinel-2 convertidos a WebP. [Licencia IGN compatible con CC BY 4.0](https://www.ign.es/web/politica-datos). |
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
