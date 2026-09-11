# MIURA 1 · Proyingel

Recreación 3D fan e independiente del vuelo de prueba de PLD Space del
7 de octubre de 2023. React, Vite y React Three Fiber. No afiliada a PLD Space.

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

Los STL de `public/` son recursos locales existentes. La textura terrestre se
sirve localmente; su procedencia está en `public/textures/README.md`. No hay
peticiones a proveedores de mapas durante la reproducción. `Earth.jsx` en la raíz
de componentes, `scrollStore.js`, `coordinates.js`, `App.css` y los shaders
antiguos se conservan como recursos previos; no gobiernan la experiencia actual.

Consultar [criterios y fuentes](../docs/flight-reconstruction.md) antes de
modificar datos o añadir MIURA 5. La app distingue 46 km/306 s publicados del
perfil nominal de 153 km/750 s de la guía de cargas útiles.

La [auditoría de fidelidad](../docs/fidelity-audit.md) registra los defectos
pendientes, las evidencias y las puertas de validación para convertir este
prototipo visual en un demostrador técnico. Mapa regional y paracaídas están disponibles;
dinámica física, aerofrenos, umbilicales y ajuste a telemetría siguen pendientes.



En España y Trayectoria, «Seguir MIURA 1 · escala real» acerca la cámara al
modelo de 12,5 m y conserva el seguimiento al reproducir o buscar un instante.
La rueda permite acercarse más; «Volver al mapa» recupera el contexto geográfico.
La línea naranja está disponible también en Cinemática y Panorámica.
