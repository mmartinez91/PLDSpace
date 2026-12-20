# PLD Space en foco · Manuel Martínez | Proyingel

Archivo fan independiente de los proyectos de PLD Space. Incluye la recreación del vuelo de MIURA 1 del 7 de octubre de 2023.

`src/Site.jsx` gestiona las rutas. `src/components/Archive.jsx` presenta las fichas y la cronología de `src/data/projects.js`. Los enlaces `#t=…` cargan el simulador bajo demanda.

## Desarrollo

Desde `miura1-web/`:

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

Para probar la reproducción en Chromium, ejecuta `npx playwright install chromium --only-shell` una vez. Después de `npm run build`, ejecuta `npm run test:e2e` con el puerto 4173 libre. Playwright inicia y detiene el servidor de vista previa.

En Windows, si el lanzador global de npm está roto pero las dependencias están
instaladas, los equivalentes son `node node_modules/vite/bin/vite.js`,
`node node_modules/eslint/bin/eslint.js .`,
`node --test tests/*.test.js` y
`node node_modules/vite/bin/vite.js build`.

## Controles

- Reproducir/pausar, reiniciar y velocidad 1×, 5× o 10×.
- Línea de tiempo accesible con teclado y táctil; botones de fase.
- Espacio pausa/reanuda y flechas avanzan/retroceden 5 segundos fuera de controles.
- Cámaras cinemática, panorámica, España y trayectoria regional; arrastra y acerca en las vistas geográficas.
- Fase de paracaídas con despliegue reversible e identificación de parámetros aproximados.
- Compartir crea un enlace al instante: `/#t=170`.
- Cambiar de pestaña pausa la misión. En reposo no se renderiza continuamente.

## Arquitectura

- `src/data/missionData.js`: resultados históricos, fuentes y capítulos.
- `src/utils/flightModel.js`: interpolación determinista; no es telemetría real.
- `src/utils/missionStore.js`: reloj y control de reproducción.
- `src/components/Experience.jsx`: escena y cámara.
- `src/components/Overlay.jsx`: narración, instrumentos y fuentes.
- `src/components/Timeline.jsx`: navegación.
- `tests/flightModel.test.js`: regresiones con el runner nativo de Node.

El vehículo y la torre se generan por código. La pintura se aplica con coordenadas
UV cilíndricas. La textura terrestre se sirve localmente y su procedencia está en `public/textures/README.md`. No hay
peticiones a proveedores de mapas durante la reproducción. `App.jsx` carga
`Scene.jsx` (three.js, R3F y drei) de forma diferida: narración y controles se
muestran antes de descargar la escena 3D.

Consultar [criterios y fuentes](../docs/flight-reconstruction.md) antes de
modificar datos o añadir MIURA 5. La app distingue 46 km/306 s publicados del
perfil nominal de 153 km/750 s de la guía de cargas útiles.

La [auditoría de fidelidad](../docs/fidelity-audit.md) registra los defectos
pendientes, las evidencias y las puertas de validación para convertir este
prototipo visual en un demostrador técnico. La recreación incluye mapa regional, aerofrenos y paracaídas. La
dinámica es simplificada. Quedan pendientes los umbilicales y el ajuste a telemetría.



En España y Trayectoria, «Seguir MIURA 1 · escala real» acerca la cámara al
modelo de 12,5 m y conserva el seguimiento al reproducir o buscar un instante.
La rueda permite acercarse más; «Volver al mapa» recupera el contexto geográfico.
La línea naranja está disponible también en Cinemática y Panorámica.
