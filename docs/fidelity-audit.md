# Auditoría de fidelidad de MIURA 1 SN1

Fecha: 10 de septiembre de 2026. Alcance: código actual, documentación local y fuentes públicas. Objetivo: demostrador técnico de Proyingel para una posible colaboración con PLD Space.

## Dictamen

La aplicación actual es un prototipo de reproducción visual. No es todavía una reconstrucción de ingeniería del vuelo. Su reloj reproducible, navegación y separación inicial de datos son aprovechables; la geografía, dinámica, cinemática del vehículo y recuperación necesitan trabajo sustancial. Compilar y pasar ocho pruebas no valida la fidelidad del vuelo.

Esta auditoría no restaura el globo ni implementa el paracaídas. Define las correcciones y cómo demostrar que funcionan. No se ha realizado todavía un análisis cuadro a cuadro de la retransmisión oficial ni se dispone de telemetría completa.

## Fuentes y alcance de la evidencia

| ID | Fuente | Qué permite afirmar | Límites |
| --- | --- | --- | --- |
| S1 | [Ficha MIURA 1 de PLD Space](https://www.pldspace.com/en/miura-1.html) | Resultado publicado: 46 km, 306 s; fecha y emplazamiento general | No proporciona la serie temporal ni define aquí incertidumbres y referencia de altitud |
| S2 | `MIURA1_Payload_Users_Guide.pdf`, v1.3, páginas 9–10 y 23–25 | Diseño nominal, dimensiones, arquitectura, secuencia ejemplar | No es el registro de SN1; 153 km/750 s y los tiempos de paracaídas de la tabla 4-2 no deben trasladarse al vuelo de 2023 |
| S3 | [Ponencia A-11 de Pablo Gallego Sanmiguel, PLD Space, simposio ESA 2024](https://airdrive.eventsairwesteuprod/production-atpi-public/fb73eb70879540d7ad5ca763da56cf73), página impresa 30, índice PDF 29 | Confirma resultados generales y apertura correcta del paracaídas de frenado | Es un resumen presentado por la empresa, no una certificación independiente de la ESA ni una tabla de eventos; no fija instante, altitud, geometría o configuración completa del paracaídas |
| S4 | [GMV News 87, octubre de 2023](https://www.gmv.com/sites/default/files/content/file/2023/10/19/114/gmv_news_87_en.pdf) | Corrobora 46 km, 306 s y participación en aviónica | Resumen de un proveedor, no entrega de telemetría |
| S5 | [Crónica de primer lanzamiento de PLD Space](https://www.pldspace.com/clon-of-first-launch-6102025053027423) | 00:19 UTC del 7 de octubre de 2023 | Equivalencia local correcta: 02:19 CEST; la publicación usa CET de forma inconsistente |

S3 se ha leído en texto completo en la página pertinente. Su captura mediante la herramienta web falló; no se afirma haber inspeccionado imágenes del paracaídas. La revisión trimestral de PLD Space localizada anteriormente no pudo abrirse íntegramente por su tamaño; no se usa como única evidencia.

## Matriz de datos

Estados: **publicado** = fuente primaria identificada; **nominal** = especificación de diseño; **estimado** = decisión del prototipo; **pendiente** = no resuelto en esta auditoría. Una cifra publicada tampoco implica precisión ilimitada.

| Elemento | Estado | Valor/evidencia | Decisión |
| --- | --- | --- | --- |
| Identidad | Publicado | MIURA 1 SN1, vuelo de prueba de octubre de 2023, S1/S3 | Mantener separada de perfiles nominales y de MIURA 5 |
| Inicio | Publicado | 2023-10-07 00:19 UTC, S5 | Mantener; definir T0 como liberación/despegue al sincronizar el vídeo |
| Apogeo | Publicado | 46 km, S1/S3 | Conservar resolución publicada; referencia vertical y error no resueltos |
| Duración | Publicado | 306 s, S1/S3 | Conservar como resultado; confirmar qué evento final delimita exactamente la duración |
| Dimensiones | Nominal | 12,5 m; diámetro 0,7 m, S2 p. 9 | Contrastar silueta SN1; diámetro de fuselaje no equivale al ancho máximo con aletas |
| Masa/carga | Nominal | 2550 kg / carga nominal 100 kg, S2 p. 9 | No tratarlas como masas medidas de SN1 |
| Propulsión | Nominal | LOX/queroseno, presión con helio, 30 kN de diseño, S2 p. 10 | Faltan curva de empuje, caudal y masa seca del vuelo |
| Ignición | Estimado | T−2 s en código | No verificado para SN1; separar ignición, subida de empuje y liberación |
| MECO | Estimado | T+103 s en código | No validado aquí con fuente primaria; duración de combustión no equivale necesariamente a tiempo desde despegue |
| Tiempo de apogeo | Estimado | T+170 s | No presentar como evento medido |
| Trayectoria | Estimado | Nodos Hermite y desplazamiento arbitrario | Sustituir por datos reconstruidos o dinámica documentada |
| Posición de plataforma | Pendiente | Solo emplazamiento general confirmado | Obtener coordenadas y datum; no fijar precisión centimétrica a partir de una localización aproximada |
| Actitud y aerofrenos | Parcialmente publicado | S3 confirma comportamiento general; código interpola un ángulo | Faltan ángulos, apertura, tiempos, geometría y control |
| Paracaídas de frenado | Publicado, detalles pendientes | Apertura confirmada en S3 | Debe aparecer; no inventar número, dimensiones o tiempos como datos reales |
| Amerizaje/rescate | Parcial | Final oceánico; no representar rescate exitoso | Para reproducir impacto lateral y hundimiento, reunir comunicación primaria completa y distinguir análisis de hipótesis |
| Viento/oleaje | Pendiente | Sin perfil medido en el proyecto | Escenarios declarados y sensibilidad; no inventar meteorología histórica |
| Audio/luz/marcas | Pendiente | Efectos y rotulación actuales creados para el prototipo | Comparación visual con referencias fechadas y revisión de procedencia |

## Hallazgos del código

| ID / prioridad | Evidencia | Consecuencia | Corrección y aceptación |
| --- | --- | --- | --- |
| F01 / P0 | `World/Earth.jsx`: plano de 8000 unidades y esfera sin cartografía; `Experience.jsx`: dos cámaras locales | Se pierde contexto geográfico, curvatura y escala de altura | Recuperar globo navegable y vista regional con trayectoria, suelo proyectado y marcador; ambas vistas deben usar el mismo estado físico |
| F02 / P0 | `flightModel.js`: altura = 1 + km × 3, pero cohete de 12,5 unidades | Escalas incompatibles para interpretar distancias o detectar contacto | Estado SI en metros y transformación de render explícita; escala real por defecto en vista geográfica, exageración solo seleccionable y rotulada |
| F03 / P0 | Nodos manuales `[103,29,0.40]`, `[170,46,0]`, etc. | Ajustar dos resultados no reconstruye el vuelo; no hay masa, fuerza, atmósfera ni viento | Separar reproducción de observaciones de modelo predictivo; validar cada uno con evidencias independientes |
| F04 / P0 | Sin componente ni evento de paracaídas; `animation.recovery` solo termina la interpolación angular | Omisión de un evento confirmado en S3 | Secuencia de extracción, inflado, tensión y descenso; mecanismo/tiempo estimados deben ser explícitos, reversibles al buscar en el tiempo |
| F05 / P0 | Rotación alrededor de la base del STL; altura aplicada a esa misma base | El morro atraviesa la superficie antes del final; la cámara puede sumergirse | Origen corporal y centro de masas explícitos, envolvente de contacto y cámara acotada; comprobar todos los instantes de descenso |
| F06 / P1 | Torre recentrada independientemente y desplazada a mano | Se pierde alineación original entre ensamblajes; sin sujeciones, umbilicales ni retracción | Preservar transformaciones del conjunto y modelar pivotes según referencias |
| F07 / P1 | Llama de dos conos y humo procedural sin relación con caudal/presión | Aspecto decorativo; pausa reproducible pero sin fidelidad propulsiva | Parámetros derivados del estado de motor, comparación con fotogramas; no simular CFD como si estuviera disponible |
| F08 / P1 | Cámara corta el delta a 0,1 s por frame | A menos de 10 FPS el tiempo de reproducción se ralentiza; las pruebas del store no ejercitan este límite | Reloj de reproducción separado del paso del integrador; prueba con frames lentos y pausa de pestaña |
| F09 / P1 | `missionData.animation`, capítulos y nodos repiten 103/170/306 | Una edición puede desincronizar llama, narrativa, gráfica y eventos | Registro único de eventos y perfil, con referencias y unidades |
| F10 / P1 | Pruebas de monotonía/continuidad del propio interpolador | No prueban geodesia, física, ajuste histórico, colisiones ni rendimiento real | Añadir oráculos externos, validación física y pruebas geométricas; separar resultados numéricos de verificación histórica |

### Reproducción numérica de F05

Con la fórmula actual de `Experience.jsx`, aproximando el morro como extremo axial a 12,5 unidades:

| T+ | Altitud mostrada | Y del morro | Y de cámara cinemática |
| --- | --- | --- | --- |
| 285 s | 1,5 km | −6,054 | 3,954 |
| 300 s | 0,150 km | −10,102 | −0,095 |
| 305 s | 0,004 km | −10,540 | −0,533 |

El mar está en Y=−0,15. A T+305 la cámara ya está por debajo. Son cálculos del código, no mediciones de una captura ni del vuelo. No basta con subir artificialmente la cámara: hay que resolver la referencia geométrica.

## Arquitectura propuesta

1. **Registro de evidencia:** cada parámetro lleva valor, unidad, estado, fuente, página/instante, referencia temporal y margen cuando exista. Los desconocidos permanecen nulos; no se transforman en cero.
2. **Estado físico común:** tiempo SI, posición y velocidad terrestres, actitud quaternion, masa, motor, aerofrenos y paracaídas. Coordenadas geodésicas para cartografía, ECEF para posición terrestre y ENU local para la plataforma. Documentar datum vertical y conversiones.
3. **Dos proveedores compatibles:** reproducción de observaciones reconstruidas y dinámica aproximada. La segunda comienza con traslación 3DOF y actitud prescrita; no se llama 6DOF hasta tener inercias, pares y control angular integrados.
4. **Dinámica:** paso fijo e integración con convergencia verificada, gravedad dependiente de altura, atmósfera, velocidad relativa al viento, arrastre, empuje y caudal. Contacto y despliegue son eventos. Nada de ajustar parámetros sin registrar objetivo, límites y sensibilidad.
5. **Representación multiescala:** origen flotante o sistemas local/global separados; ambos reciben el mismo estado y el mismo reloj. Globe/seguimiento/inspección son cámaras, no trayectorias diferentes.
6. **Reproducción determinista:** buscar un instante restaura todos los subsistemas, incluidos umbilicales, llama, aerofrenos y tela. Integración precalculada o checkpoints para evitar que el historial de navegación cambie el resultado.

## Plan de ejecución y puertas de validación

| Orden | Entrega concreta | Criterio de aceptación |
| --- | --- | --- |
| 1 | Registro de evidencias y lista de eventos extraídos del vídeo oficial | URL y timecode por observación, distinción entre reloj del vídeo y T0; discrepancias preservadas, no promediadas a ciegas |
| 2 | Base geográfica y globo restaurado | Plataforma sobre referencia cartográfica, unidades coherentes, trayectoria sincronizada, 46 km sin exageración silenciosa; pruebas de conversión y capturas local/global |
| 3 | Modelo corporal, rampa y cámara | Dimensiones y alineaciones revisadas; sin penetración previa al contacto; seguimiento estable durante toda la orientación |
| 4 | Secuencia completa de descenso | Aerofrenos y paracaídas visibles; tiempos/configuración respaldados o rotulados como estimados; sin rescate exitoso; retroceso no deja estados residuales |
| 5 | Modelo dinámico aproximado | Convergencia al reducir paso, conservación en casos ideales, masa no negativa, control de unidades y sensibilidad a parámetros desconocidos |
| 6 | Ajuste a observaciones | Error por muestra reportado respecto a su incertidumbre; apogeo/duración solos no bastan; no fijar tolerancias históricas sin resolución de referencia |
| 7 | Revisión de presentación | Capturas comparadas con referencias de SN1, escritorio/móvil físico, accesibilidad, tiempos de carga y frame time medidos en equipos identificados |

Antes de presentar a PLD Space: ninguna contradicción conocida sin explicar, eventos principales completos, evidencia navegable y límites visibles. No exigir datos privados para empezar, pero tampoco sustituirlos por afirmaciones de exactitud.

## Información que aportaría una colaboración

Preparar, sin enviar todavía, una solicitud de datos publicables: cronología de eventos y definición de T0; altitud/velocidad/posición con sistema de referencia y frecuencia; configuración exterior de SN1; parámetros publicables de masa/propulsión; cronología y dimensiones de aerofrenos/paracaídas; referencias de plataforma; permiso de uso de imágenes, marcas y geometrías. No son requisitos para seguir desarrollando el prototipo, sí para elevar su fidelidad validada.

## Estado al cierre de esta auditoría

- Realizado: revisión de código, matriz de evidencia, confirmación primaria de paracaídas y diagnóstico numérico de penetración/cámara.
- Reutilizable: control de reproducción, enlaces temporales, interfaz y runner de pruebas.
- Pendiente: todas las entregas de implementación de la tabla; análisis de vídeo, globo y paracaídas todavía no restaurados.
- No realizado: publicación, contacto con PLD Space o afirmación de simulador físicamente validado.

## Implementación posterior — 10 de septiembre de 2026

La tabla anterior conserva el diagnóstico del prototipo previo, no describe
literalmente el código actualizado.

- F01/F02: globo cartográfico navegable y vista regional restaurados; trayectoria,
  proyección sobre el suelo y referencia de 100 km. Escala terrestre explícita;
  escena local en metros. Origen y recorrido horizontales aproximados.
- F04: paracaídas visual con inflado reversible, cuerdas y fase propia. Apertura
  histórica documentada; geometría, arnés, tiempo y actitud estimados. Aerofrenos
  y secuencia mecánica completa todavía pendientes.
- F05: pivote central geométrico, envolvente de contacto y cámara sobre el mar.
  Pruebas sobre el STL real normalizado; esto no valida su centro de masas.
- F08: eliminado el recorte de delta a 0,1 s; el reloj conserva tiempo a bajo FPS.
- F09: eventos compartidos por capítulos y perfil; ruta y recuperación parametrizadas.
- F10: pruebas de geografía, distancia geodésica esférica, inflado reversible,
  geometría y reloj, además de las regresiones existentes.

F03, F06, F07 y las puertas de validación física e histórica permanecen abiertas.
La interpolación Hermite sigue siendo una recreación, no un integrador de vuelo.
No se ha publicado ni contactado con PLD Space.

Validación de esta entrega: 14/14 pruebas Node; ESLint sin errores; build Vite
correcto (aviso de bundle principal superior a 500 kB y Browserslist antiguo).
Revisión en navegador de escritorio y viewport 390×844: globo, trayectoria,
paracaídas, fin y retorno a rampa; consola sin errores en las comprobaciones.
No equivale a prueba en teléfono físico ni a medición de rendimiento.

## Sustitución del globo por España — 10 de septiembre de 2026

Por petición del usuario se elimina la esfera mundial y su textura. La nueva
malla contiene únicamente 10° O–5° E, 34–45° N; conserva la curvatura y la
proyección geográfica de la trayectoria. Textura NASA GIBS regional de
3072×2252 píxeles (793 kB), servida localmente y solicitada por el navegador solo
al abrir España o Trayectoria. Cámaras con límites de zoom regionales.
El producto no carga cartografía de Australia ni otros continentes completos.

Verificación: 15 pruebas Node, incluida correspondencia entre esquinas UV,
coordenadas y límites regionales; ESLint y build. Revisión visual de España y
golfo de Cádiz. La imagen compuesta no representa el día del lanzamiento y su
resolución no sustituye una ortofoto de la plataforma.
