# PLDSpace Project Map

El contexto maestro de la arquitectura del proyecto se define en este documento.

## Estructura de Directorios

### Raíz del repositorio (`g:\Proyingel\Repos\PLDSpace`)
- **Archivos 3D y Documentación**:
  - `Clean_engine.stl`
  - `MIURA1_Payload_Users_Guide.pdf`
  - `Miura-1_Full.stl`
  - `Miura-1_Tower.stl`
  - `Miura-1_v53.stl`

- **Proyecto Frontend (`miura1-web`)**:
  Aplicación web interactiva sobre Miura 1 desarrollada en React y React Three Fiber (R3F).

#### Directorio `miura1-web`
- Archivos de configuración: `package.json`, `vite.config.js`, `tailwind.config.js`, `eslint.config.js`, `postcss.config.js`
- `index.html`: Punto de entrada principal HTML.
- **`public/`**:
  - `MIURA1.stl`, `Miura-1_Tower.stl`, `Miura-1_v53.stl` — Modelos 3D estáticos.
  - `vite.svg`

#### Directorio `miura1-web/src`
- **Puntos de entrada y CSS**: `main.jsx`, `reactRoot.js`, `App.jsx`, `index.css`, `App.css`.

- **`assets/`**:
  - `react.svg`

- **`components/`** (Componentes principales de la UI y de la escena 3D R3F):
  - `Earth.jsx` — Representación global/tierra (wrapper).
  - `Experience.jsx` — Componente R3F principal que coordina la escena 3D general.
  - `LaunchTower.jsx` — Modelo y comportamiento de la torre de lanzamiento 3D.
  - `Loader.jsx` — Pantalla de carga / indicador de progreso.
  - `Overlay.jsx` — UI sobrepuesta 2D (HTML) que acompaña el recorrido.
  - `Particles.jsx` — Sistema de partículas generales.
  - `Rocket.jsx` — El cohete Miura 1.
  - `RocketFlame.jsx` — Efecto visual de despegue y fuego.
  - `Timeline.jsx` — Líneas de tiempo vinculadas al progreso de la misión.
  - **`World/`**:
    - `Earth.jsx` — Representación detallada del globo terráqueo.
    - `LaunchSite.jsx` — Elementos del entorno estático del sitio de lanzamiento.

- **`data/`**:
  - `missionData.js` — Datos estructurados de la misión.

- **`shaders/`**:
  - `rocketFlame.js` — Shaders GLSL personalizados para el efecto de llama.

- **`utils/`**:
  - `coordinates.js` — Utilidades de coordenadas espaciales.
  - `scrollStore.js` — Manejo de estado de scroll (Zustand store).

## Tecnologías Principales y Decisiones Arquitectónicas
- **Vite** como empaquetador / servidor de dev.
- **React** y **@react-three/fiber** para construir la interfaz y la escena 3D declarativa.
- **Tailwind CSS** para un estilo rápido y coherente mediante utility classes.
