# MIURA 1: criterio de reconstrucción

Revisión: 10 de septiembre de 2026. Véase la [auditoría de fidelidad](fidelity-audit.md), que sustituye el criterio anterior de suficiencia del prototipo y define las correcciones pendientes.

## Vuelo representado

SN1, 7 de octubre de 2023, El Arenosillo (Huelva). La ficha oficial de
[MIURA 1](https://www.pldspace.com/en/miura-1.html) publica 46 km de apogeo y
306 segundos de vuelo hasta el Atlántico. El lanzamiento ocurrió a las
00:19 UTC, equivalentes a las 02:19 CEST en España. La
[crónica de PLD Space](https://www.pldspace.com/clon-of-first-launch-6102025053027423)
usa la abreviatura CET junto a esa conversión; la interfaz emplea CEST,
correspondiente al horario de verano de esa fecha.

## La guía no es la telemetría del vuelo

`MIURA1_Payload_Users_Guide.pdf`, versión 1.3:

- Página 9: longitud 12,5 m, diámetro 0,7 m, una etapa, LOX/queroseno.
- Página 10: arquitectura de propulsión y recuperación nominal.
- Páginas 23–25, tabla 4-2: trayectoria **ejemplar**, estimada para 100 kg
  de carga: MECO a 122 s, apogeo de 153 km a 270 s, amerizaje a 750 s.

La app anterior mezclaba ese ejemplo con el vuelo histórico. Se ha eliminado
esa mezcla, la afirmación de superar 100 km y la recuperación exitosa implícita.

## Modelo y límites

`src/data/missionData.js` separa resultados publicados de parámetros de
animación. `src/utils/flightModel.js` produce un estado determinista por instante.

### Dinámica simplificada · 18 de diciembre de 2026

El perfil en `src/utils/trajectory.js` usa segundos y metros. Se conservan
los resultados publicados de [PLD Space](https://www.pldspace.com/miura-1.html)
de 46 km y 306 s. Los tiempos intermedios, la actitud y los coeficientes son
hipótesis de animación. No se ha ajustado una serie de telemetría.

- Desde reposo se interpola el ascenso propulsado con una cúbica que llega
  al corte estimado (103 s) con la posición y velocidad del tramo balístico.
  Entre el corte y el apogeo supuesto (170 s), la altura es
  `46000 − 9,7 × (170 − t)² / 2`. Se ignora la resistencia durante este tramo.
- Desde el apogeo se integra la velocidad vertical descendente con aceleración
  `9,7 − (k + 0,00011 × aerofreno + 0,006 × apertura²) × exp(−altura / 8000) × velocidad²`.
  La variable aerofreno aumenta de 0 a 1 entre T+205 y T+214 s y se mantiene
  hasta el contacto. La apertura corresponde al paracaídas. La ponencia A-11
  confirma el uso de aerofrenos en reentrada. Los cuatro paneles, sus bisagras,
  la posición, el ángulo y los tiempos son aproximaciones para la animación.
  La densidad exponencial y las resistencias efectivas simplifican la atmósfera
  y el frenado. Se ajustó k por bisección hasta obtener altura cero a 306 s.
  El valor depende del paso y de los demás parámetros. Si cambian, hay que
  recalibrarlo y comprobar la altura justo antes del contacto.
- Se precalcula una tabla con el método del punto medio a 20 Hz. La interpolación
  cúbica entre muestras conserva sus velocidades y permite avanzar o retroceder
  sin depender de los fotogramas. El vuelo termina al tocar el agua con velocidad
  descendente. Al llegar a 306 s, el reloj se detiene. Una animación breve de espuma y gotas ilustra el contacto sin añadir tiempo de vuelo.
- El vehículo asciende en vertical durante los primeros 8 s. La velocidad
  horizontal aumenta hasta el corte, permanece constante hasta el apogeo y
  disminuye al descender. El giro balístico y la oscilación amortiguada bajo la
  cúpula son visuales. Faltan empuje y masa variables, viento y
  dinámica de seis grados de libertad.

La escena local usa metros: el vehículo mide 12,5 m y la altitud se convierte de km
a metros. El pivote es el centro geométrico, no un centro de masas medido. Una
envolvente conservadora mantiene el vehículo sobre el mar; la altitud visual
local representa la separación de esa envolvente. La cámara permanece sobre
la superficie. El set costero y su desplazamiento tangente siguen estilizados.

Las vistas España y Trayectoria usan un recorte de Tierra esférica de radio 6.371 km, coordenadas
terrestres cartesianas y factor de render 100 / 6.371.000. La ruta de 40 km al
suroeste y el origen aproximado 37,097° N, 6,738° O son un escenario ilustrativo.
La altura de 46 km no se exagera; el marcador sí se amplía para verlo. Se muestran
la proyección sobre el suelo y la referencia de 100 km. La textura es de contexto,
sin detalle cartográfico local ni nubes históricas; su procedencia está en
`public/textures/README.md`.

La ponencia A-11 de PLD Space (ESA 2024, p. 30) confirma la apertura del paracaídas
de frenado. La escena ahora representa apertura reversible desde T+285 s durante
4 s, cúpula de 6 m y unión prescrita al morro. Tiempo, tamaño, arnés, forma y
actitud son aproximaciones; no representan dinámica de tela ni cargas medidas.
La [fotografía y las declaraciones de Raúl Torres recogidas por Diario de Huelva](https://www.diariodehuelva.es/provincia/miura-pudo-recuperar-porque-hundio-mar-choque-lateral-amerizaje/20231011134641309675.html)
orientan la apariencia de la vela clara y lobulada y el contacto lateral. La
rotación de los últimos 12 segundos, los paneles de la vela y las olas son
decisiones de animación. No se conoce la secuencia precisa del impacto. El
vehículo no se recuperó. La posible inmersión se representa en un epílogo separado.

## Datos y verificación

Las pruebas de Node comprueban límites, monotonía, continuidad, retroceso,
encendido/apagado, estados de reproducción y enlaces malformados.
También se prueban conversiones geográficas, distancia sobre esfera, reproducción
a bajo FPS, inflado reversible y vértices del fuselaje y las aletas frente al plano del mar.
No equivalen a validar físicamente la trayectoria. La revisión visual debe
cubrir rampa, ascenso, apogeo, descenso, final y pantalla estrecha.

## Siguiente etapa: MIURA 5

La [ficha oficial](https://www.pldspace.com/en/miura-5-2.html) describe un
lanzador orbital de dos etapas. Una simulación futura necesita geometría,
eventos de separación, sistemas de referencia y modelo orbital propios.
No basta con sustituir la malla o multiplicar este perfil.

No se promete una fecha de lanzamiento en la app. Las referencias públicas
consultadas incluyen planes antiguos de 2026; debe revisarse el calendario
oficial antes de publicar cualquier cuenta atrás.

## Difusión y Proyingel

Firma y enlace a Proyingel, declaración fan independiente y enlaces `#t=170`
para compartir instantes. La función usa Web Share o copia al portapapeles,
con campo de copia manual si falla. No envía publicaciones automáticamente.
Antes de publicar: fijar dominio final, añadir imagen Open Graph y URL absoluta,
probar teléfonos reales y
revisar los hitos intermedios contra vídeo/telemetría primaria si se obtiene.



El mapa actual contiene únicamente el recorte ibérico (10° O–5° E, 34–45° N),
con textura NASA GIBS de 3072×2252 píxeles. No se carga la textura del mundo.
La vista España ofrece contexto peninsular y Trayectoria encuadra el golfo de
Cádiz; la imagen solo se solicita cuando se abre una de estas vistas.

## Inspección del vehículo y trayectoria — 10 de septiembre de 2026

Todas las cámaras muestran la ruta prescrita. En las cámaras locales se expresa
respecto al origen móvil en metros. En España y Trayectoria se renderiza el modelo
normalizado a 12,5 m con el mismo factor de escala que la cartografía; su actitud
sigue siendo ilustrativa. El botón «Seguir MIURA 1 · escala real» apunta al centro
del vehículo y traslada la cámara con él, manteniendo el zoom elegido. Incluye
el paracaídas y un margen de encuadre durante su despliegue.

A distancias geográficas se usa además un marcador etiquetado MIURA 1; se oculta
al acercarse a menos de unos 1,9 km. El modelo no cambia de tamaño. Escala real
significa proporciones métricas del mundo virtual, no tamaño físico 1:1 en el
monitor. La ruta naranja es la reconstrucción completa, no una estela de gases.
Al finalizar el vuelo no se representa una recuperación exitosa.

Validación de seguimiento: 17/17 pruebas Node, ESLint y build correctos. Revisión
visual de inspección geográfica en apogeo/descenso, cambio a Cinemática,
reproducción y viewport 390×844. Consola sin errores durante estas comprobaciones.
El bundle mantiene el aviso de tamaño de Vite; no se ha medido rendimiento en
un teléfono físico.

## Cartografía con detalle progresivo — 10 de septiembre de 2026

Se añaden capas IGN OI.OrthoimageCoverage (PNOA / Sentinel-2 según escala) a la
base de contexto: España 4096×3004, Huelva 3072×3072, entorno de El Arenosillo
2048×2048 y un recorte próximo 2048×2048. La escena de vuelo utiliza también
la ortofoto local. Los cuatro recursos IGN suman 4,6 MB,
con dimensiones originales y transparencia. La atribución figura en Datos y
fuentes y en `public/textures/README.md`, junto a límites y parámetros de descarga.

La mejora aporta información nueva; no amplía artificialmente Blue Marble.
La cobertura puede mostrar diferencias de color y fecha entre mosaicos y con
Portugal/mar, donde se conserva NASA. La cartografía no valida la posición
aproximada del lanzamiento ni reproduce el terreno a fecha de octubre de 2023.

La costa usa una toma Sentinel-2B del 3 de agosto de 2025. El aspecto nocturno
es una interpretación. La superficie local de Copernicus GLO-30 incluye vegetación
y edificios. Los 34 m de la referencia aproximada de lanzamiento proceden de esa
malla. Para apoyar la plataforma se nivela el entorno inmediato y se integra
gradualmente con el relieve. El ajuste visual de origen (34 m más 3,12 m de
plataforma) se reduce a cero en los primeros 2 km horizontales. No altera la
telemetría ilustrativa ni los 46 km publicados.

En el golfo, ETOPO 2022 aporta el relieve regional y la batimetría. Los tonos
de azul representan profundidad. El agua permanece a cota cero. La etiqueta
del mapa estima la superficie o el fondo bajo la posición simulada del vehículo.
Estas muestras no identifican el lugar real de caída. Véanse las
[fuentes y licencias](../miura1-web/public/textures/README.md).

## Luz nocturna y atmósfera de MIURA 1

La hora publicada por [PLD Space](https://www.pldspace.com/miura-1.html)
sitúa el vuelo de madrugada. La [imagen de la rampa de RTVE](https://www.rtve.es/play/videos/informativo-24h/miura-1-primer-cohete-privado-cien-cien-espanol-espacio/6984431/)
y la [fotografía de la estela](https://commons.wikimedia.org/wiki/File:Estela_del_lanzamiento_exitoso_del_cohete_MIURA_1.jpg)
orientan el contraste entre el vehículo iluminado, el cielo oscuro y el halo cálido.
La estela de larga exposición acumula luz durante el ascenso. En tiempo real
se representa el foco móvil y se atenúa el resplandor de la rampa al ganar altura.
[Vídeo del primer vuelo de PLD Space](https://www.youtube.com/watch?v=vxILM2ZdNhA).
Las referencias se enlazan sin incorporar sus imágenes al simulador.

En las cámaras locales se integra la densidad de una capa de nubes en diez
muestras por rayo. El intervalo de 2150 a 3650 m, el viento, el claro sobre
la rampa y la exposición son opciones artísticas. La bruma usa una escala
vertical de 8200 m y el horizonte sigue la curvatura terrestre. No disponemos
de un perfil meteorológico verificado del vuelo. Todos estos efectos dependen
del tiempo de misión y dejan intacta la trayectoria.

## Motor y escape de MIURA 1

La [ficha de PLD Space](https://www.pldspace.com/miura-1.html) identifica un
TEPREL-B de queroseno y oxígeno líquido. En el [vídeo de RTVE del 7 de octubre](https://www.rtve.es/play/videos/informativo-24h/miura-1-primer-cohete-privado-cien-cien-espanol-espacio/6984431/)
se aprecia la diferencia entre la rampa iluminada, el destello de ignición
y el foco cálido en ascenso (aproximadamente 00:05, 00:17 y 00:33 del vídeo).
Son tiempos de montaje. La [fotografía de la estela](https://commons.wikimedia.org/wiki/File:Estela_del_lanzamiento_exitoso_del_cohete_MIURA_1.jpg)
sirve como referencia de color. La exposición prolongada registra el movimiento
de la fuente luminosa y no permite inferir la duración del humo.

El perfil de la campana, las bandas de la llama, la expansión con la altura y el
enfriamiento del borde son ilustrativos. Las partículas de la plataforma permanecen
en tierra. La estela en vuelo se reconstruye a partir de los últimos 1,6 s de
trayectoria simulada y se desvanece tras el corte. No se han importado imágenes
ni se han deducido parámetros de funcionamiento del motor de los fotogramas.

## Superficie del Atlántico y contacto lateral

El [testimonio y la fotografía publicados por Diario de Huelva](https://www.diariodehuelva.es/provincia/miura-pudo-recuperar-porque-hundio-mar-choque-lateral-amerizaje/20231011134641309675.html)
respaldan la hipótesis del contacto lateral y el descenso con paracaídas.
Para comparar la escala del vehículo sobre el agua se consultaron también
la [fotografía de la ESA](https://www.esa.int/ESA_Multimedia/Images/2019/04/Drop_test_of_microlauncher_first_stage)
y el [vídeo del ensayo de caída de 2019](https://www.esa.int/ESA_Multimedia/Videos/2019/04/Reusability_Drop_test_of_microlauncher_s_demonstration_first_stage)
(en particular, la vista del mar hacia 00:52). Ese ensayo diurno corresponde
a un demostrador de MIURA 5. No documenta el estado del golfo durante SN1.

En la vista de vuelo se superponen seis trenes de olas con dispersión de aguas
profundas. Las pendientes modulan el reflejo del cielo y de una luz fría
ilustrativa. La posición de esa luz, las amplitudes y las direcciones no proceden
de mediciones de aquella noche. El reflejo del fuselaje se aproxima por su eje.
La altitud del simulador sigue referida al nivel medio del mar.

Al llegar a T+306 s el reloj de misión se detiene. Un efecto visual de 1,35 s
muestra el avance de la espuma y la caída de las gotas a ambos lados del vehículo.
El enlace directo al final y la preferencia de movimiento reducido muestran el
fotograma del amerizaje con acceso manual al epílogo. Las referencias externas
solo se enlazan.

## Epílogo hipotético de MIURA 1

Según [Raúl Torres, citado por Diario de Huelva el 11 de octubre de 2023](https://www.diariodehuelva.es/provincia/miura-pudo-recuperar-porque-hundio-mar-choque-lateral-amerizaje/20231011134641309675.html),
un posible impacto lateral pudo permitir la entrada de agua y provocar un
hundimiento parcial o total. Los barcos llegaron aproximadamente hora y media
después. Ese intervalo no mide el tiempo que permaneció a flote el vehículo.
La fotografía del descenso y el vídeo del ensayo de 2019 citados arriba no
muestran el hundimiento de SN1. No se ha localizado una grabación pública de
esa secuencia.

La escena elige la hipótesis de inmersión completa. El balanceo, la pérdida
de flotabilidad por la popa, la deriva, el plegado de la vela y la espuma se
animan durante diez segundos de tiempo narrativo. No se simulan daños internos,
el fondo marino ni una posición final del vehículo. La cámara de superficie
sustituye a la de popa al contacto y el oleaje oculta las partes sumergidas.

En reproducción 3D local, el epílogo sigue al contacto con el reloj de misión
fijo en T+306 s. Se puede pausar, continuar o repetir. Cambiar al mapa o buscar
otro instante lo reinicia. El modo de movimiento reducido evita el inicio automático.
