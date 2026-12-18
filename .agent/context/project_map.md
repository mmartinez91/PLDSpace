# Mapa de PLDSpace

La aplicación React y Vite se desarrolla desde `miura1-web/`. Consulta su
[README](../../miura1-web/README.md) para ejecutar las pruebas y compilar.

## Recursos

- La raíz conserva la guía de carga útil en PDF. Los recursos cartográficos están en `miura1-web/public/textures/`.
- La geometría y la pintura se generan con `vehicleGeometry.js`, `vehiclePaint.js` y `LaunchTower.jsx`.
- [Reconstrucción del vuelo](../../docs/flight-reconstruction.md) distingue resultados publicados y parámetros ilustrativos. La [auditoría](../../docs/fidelity-audit.md) documenta las limitaciones.

## Código de miura1-web/src

- `main.jsx` arranca la aplicación. `App.jsx` coordina los controles y carga `components/Scene.jsx` bajo demanda.
- `components/Experience.jsx` coordina la cámara, la animación y los componentes 3D. `components/World/` contiene la Tierra, el mapa y la base de lanzamiento.
- `components/Overlay.jsx` y `components/Timeline.jsx` muestran la información y los controles. Los estilos globales viven en `index.css`.
- `data/missionData.js` contiene las fuentes, fases y parámetros. En `utils/`, `flightModel.js` calcula el vuelo, `vehiclePose.js` la orientación y `geography.js` y `regionalMap.js` las posiciones geográficas.
- `utils/missionStore.js` gestiona la reproducción y `utils/useMission.js` conecta el estado con React.

## Validación

`tests/` contiene las pruebas de Node y `e2e/` las de Chromium con Playwright.
[GitHub Actions](../../.github/workflows/ci.yml) ejecuta ambas junto con ESLint, la compilación y la auditoría npm.
