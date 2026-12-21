// Reviewed manually. Dates reflect publication, not predicted mission dates.
export const reviewed = '21 dic 2026';
export const sources = {
  sn1: {
    publisher: 'PLD Space', title: 'MIURA 1 · Resultados del vuelo SN1',
    url: 'https://www.pldspace.com/miura-1.html',
  },
  five: {
    publisher: 'PLD Space', title: 'MIURA 5 · Etapas y motores',
    url: 'https://www.pldspace.com/miura-5.html',
  },
  throttle: {
    publisher: 'ESA', title: 'Vídeo · Modulación de empuje del TEPREL-C',
    url: 'https://www.esa.int/es/media/throttle-testing-for-miura-5-rocket-engine',
  },
  enginePhoto: {
    publisher: 'Microsiervos', title: 'Fotografía de PLD Space · TEPREL-C Vac y TEPREL-C',
    url: 'https://www.microsiervos.com/archivo/espacio/pld-space-encendido-dos-minutos-motor-primera-etapa-miura-5.html',
  },
  hotFire: {
    publisher: 'PLD Space', title: 'Vídeo · 120 segundos de encendido del TEPREL-C',
    url: 'https://www.youtube.com/watch?v=vRyZwdpsaHM',
  },
  structures: {
    publisher: 'PLD Space', title: 'Validación de componentes y estructuras de MIURA 5',
    url: 'https://www.pldspace.com/news/pld-space-avanza-desarrollo-miura-5.html',
  },
  drop: {
    publisher: 'ESA', title: 'Vídeo · Ensayo de caída del demostrador de primera etapa',
    url: 'https://www.esa.int/ESA_Multimedia/Videos/2019/04/Reusability_Drop_test_of_microlauncher_s_demonstration_first_stage',
  },
  tests: {
    publisher: 'PLD Space', title: 'Ensayos de sistema y previsión de vuelo',
    url: 'https://www.pldspace.com/news/pld-space-inicia-fase-ensayos-miura5-nivel-sistema-con-tres-vehiculos-fabricados-y-nuevas-capacidades-industriales.html',
  },
  sat: {
    publisher: 'PLD Space', title: 'Contrato con Sateliot para dos Tritó',
    url: 'https://www.pldspace.com/news/sateliot-pld-space-firman-primer-contrato-comercial-lanzamiento-dedicado-miura5-dos-satelites-trito.html',
  },
  esa: {
    publisher: 'ESA', title: 'European Launcher Challenge · Primeros contratos',
    url: 'https://www.esa.int/articles/about-us/directorates/space-transportation/first-contracts-kick-off-european-launcher-challenge',
  },
  nine: {
    publisher: 'PLD Space', title: 'MIURA 9 · Origen del programa',
    url: 'https://www.pldspace.com/miura-9.html',
  },
  scale: {
    publisher: 'PLD Space', title: 'De MIURA 1 a MIURA 9 y Next',
    url: 'https://www.pldspace.com/en/news/validate-to-scale-from-miura-1-to-miura-5-and-beyond.html',
  },
  interview: {
    publisher: 'Infoespacial', title: 'Entrevista sobre MIURA 5 y MIURA 9',
    url: 'https://www.infoespacial.com/texto-diario/mostrar/6067732/pld-space-preve-llevar-miura-5-kourou-primavera-2027-aspira-realizar-lanzamientos-ese-ano',
  },
  next: {
    publisher: 'PLD Space', title: 'MIURA Next · Configuración central',
    url: 'https://www.pldspace.com/miura-next.html',
  },
  heavy: {
    publisher: 'PLD Space', title: 'MIURA Next Heavy · Dos propulsores laterales',
    url: 'https://www.pldspace.com/en/miura-next-heavy.html',
  },
  super: {
    publisher: 'PLD Space', title: 'MIURA Next Super Heavy · Cuatro propulsores laterales',
    url: 'https://www.pldspace.com/miura-next-super-heavy.html',
  },
  lince: {
    publisher: 'PLD Space', title: 'LINCE · Transporte y retorno orbital',
    url: 'https://www.pldspace.com/lince.html',
  },
  spark: {
    publisher: 'PLD Space', title: 'Convocatoria del programa SPARK',
    url: 'https://www.pldspace.com/news/pld-space-lanza-el-programa-spark-que-permite-acceder-sin-coste-a-los-dos-primeros-vuelos-de-miura-5-para-impulsar-la-innovacion-desde-el-espacio.html',
  },
};

export const projects = [
  {
    id: 'miura-5', name: 'MIURA 5', category: 'Lanzador orbital', status: 'En ensayos',
    summary: 'Dos etapas para llevar pequeños satélites a órbita desde la Guayana Francesa.',
    facts: [['Altura', '35,7 m'], ['Diámetro', '2 m'], ['Carga en SSO', 'Hasta 540 kg']],
    sections: [
      ['El primer vuelo', 'El 19 de octubre de 2026, PLD Space comunicó que tenía dos unidades para ensayos y un primer vehículo de vuelo en integración. Situó la prueba de lanzamiento en el primer semestre de 2027, desde Kourou. Es una previsión sin fecha de despegue confirmada.', 'tests'],
      ['¿Cuándo despegará?', 'En una entrevista posterior, Raúl Torres habló de intentar el lanzamiento hacia junio de 2027 si se completan los ensayos y la preparación de la base. El calendario puede cambiar.', 'interview'],
      ['De Elche a Kourou', 'Elche concentra la fabricación y la integración. En Teruel se prueban los motores y las etapas. El Centro Espacial de Guayana, en Kourou, es la base prevista para el lanzamiento.', 'scale'],
      ['Un vuelo dedicado o compartido', 'Un satélite puede reservar un lanzamiento o compartirlo con otras cargas. La ESA indica hasta 540 kg para una órbita heliosíncrona (SSO), en la que el satélite pasa sobre un lugar aproximadamente a la misma hora solar local.', 'esa'],
      ['Dos satélites Tritó', 'En febrero de 2026, Sateliot y PLD Space anunciaron un contrato para un lanzamiento dedicado de dos satélites. La firma acredita el acuerdo comercial. El vuelo sigue pendiente.', 'sat'],
    ],
    parts: [
      ['Primera etapa', 'Cinco TEPREL-C', 'Cada motor tiene un empuje de diseño de 190 kN. Los cinco usan queroseno y oxígeno líquido para impulsar el vehículo durante el ascenso.'],
      ['Segunda etapa', 'TEPREL-C Vacuum', 'Un motor adaptado al vacío, con 75 kN de empuje y una tobera de 1,35 m de diámetro, continúa la aceleración tras la separación.'],
      ['Carga útil', 'Destino orbital', 'La cofia protege la carga en el ascenso. PLD Space contempla una etapa adicional opcional para ajustar la entrega en órbita.'],
    ],
    sources: ['five', 'hotFire', 'enginePhoto', 'throttle', 'tests', 'structures', 'drop', 'interview', 'esa', 'sat', 'scale'],
  },
  {
    id: 'miura-1', name: 'MIURA 1', category: 'Demostrador suborbital', status: 'Vuelo realizado',
    summary: 'El vuelo de 306 segundos que partió de El Arenosillo el 7 de octubre de 2023.',
    facts: [['Apogeo', '46 km'], ['Duración', '306 s'], ['Despegue', 'Huelva']],
    sections: [
      ['Una noche en El Arenosillo', 'El demostrador SN1 despegó de Huelva, alcanzó 46 km de altitud y terminó su vuelo en el Atlántico. La experiencia interactiva permite detener el reloj y comparar la trayectoria con el mapa.', 'sn1'],
      ['Lo que se recrea', 'El apogeo y la duración son resultados publicados. El trazado sobre el mar, la actitud del vehículo y los tiempos intermedios del simulador son estimaciones visuales.', 'sn1'],
    ],
    sources: ['sn1', 'scale'],
  },
  {
    id: 'miura-9', name: 'MIURA 9', category: 'Lanzador orbital', status: 'I+D',
    summary: 'Un vehículo de mayor capacidad para satélites medianos y constelaciones.',
    facts: [['Motores previstos en la base', '9'], ['Diámetro', '3 m'], ['SSO a 500 km', 'Hasta 1.500 kg']],
    sections: [
      ['De Block 1.2 a MIURA 9', 'En octubre de 2024 el proyecto se presentó como MIURA 5 Block 1.2. PLD Space adoptó el nombre MIURA 9 para distinguir el nuevo vehículo y su mayor escala.', 'nine'],
      ['El objetivo orbital', 'El diseño combina nueve motores TEPREL en la primera etapa y uno adaptado al vacío en la segunda. La ficha fija como objetivo hasta 1.500 kg en una órbita heliosíncrona de 500 km de altitud.', 'nine'],
      ['Más diámetro y más motores', 'Según la entrevista de Infoespacial a Raúl Torres, la propuesta pasa de cinco a nueve motores y de unos dos a tres metros de diámetro. Estas cifras describen una arquitectura en desarrollo.', 'interview'],
      ['El contrato europeo', 'La ESA publicó un contrato de 158,9 millones de euros con PLD Space en el European Launcher Challenge. PLD Space vincula MIURA 9 a ese programa. La cifra corresponde al contrato global.', 'esa'],
      ['Camino a Next', 'PLD Space prevé trasladar a MIURA Next la experiencia que obtenga con estructuras de mayor tamaño, propulsión y sistemas de navegación de MIURA 9.', 'scale'],
    ],
    sources: ['nine', 'interview', 'esa', 'scale'],
  },
  {
    id: 'miura-next', name: 'MIURA Next', category: 'Familia de lanzadores', status: 'I+D',
    summary: 'Tres configuraciones para aumentar la carga orbital a partir de un cuerpo central.',
    facts: [['Altura de diseño', '58 m'], ['Diámetro central', '3,5 m'], ['Variantes', '3']],
    sections: [
      ['Next', 'El vehículo central de dos etapas se plantea para poner en órbita más de 13 toneladas. Su primera etapa serviría también de base para las versiones de mayor capacidad.', 'next'],
      ['Next Heavy', 'Con dos propulsores laterales, PLD Space plantea una capacidad de 36 toneladas para una órbita de referencia a 420 km, a la altura de la Estación Espacial Internacional.', 'heavy'],
      ['Next Super Heavy', 'La versión con cuatro propulsores laterales apunta a un máximo de 53 toneladas. Las capacidades anunciadas dependen del destino y de la configuración de cada misión.', 'super'],
    ],
    sources: ['next', 'heavy', 'super'],
  },
  {
    id: 'lince', name: 'LINCE', category: 'Cápsula espacial', status: 'I+D',
    summary: 'Una cápsula para llevar personas o carga a órbita y traerlas de vuelta.',
    facts: [['Tripulación prevista', '4–5'], ['Diámetro', '3,1 m'], ['Volumen de carga', '8 m³']],
    sections: [
      ['El viaje de vuelta', 'MIURA Next proporcionaría el impulso para alcanzar la órbita. LINCE sería el vehículo encargado de transportar a la tripulación o la carga y regresar a la Tierra.', 'lince'],
      ['Dos perfiles de misión', 'PLD Space plantea una versión para cuatro o cinco astronautas. Para la misión de carga a 420 km publica objetivos de 5.000 kg de subida y 3.400 kg de retorno. Son prestaciones de diseño para perfiles diferentes.', 'lince'],
    ],
    sources: ['lince', 'next'],
  },
  {
    id: 'spark', name: 'SPARK', category: 'Programa de acceso', status: 'Convocatoria de 2024',
    summary: 'Una iniciativa para que equipos de investigación y empresas prueben satélites en órbita.',
    facts: [['Anuncio', 'Jun 2024'], ['Vuelos previstos', '2'], ['Lanzador', 'MIURA 5']],
    sections: [
      ['Una plaza a bordo', 'PLD Space ofreció acceso sin coste de lanzamiento para satélites seleccionados en los dos primeros vuelos de demostración de MIURA 5. El límite conjunto de la convocatoria era de 450 kg por vuelo, repartidos entre los satélites elegidos.', 'spark'],
      ['Cómo leer el calendario', 'La convocatoria de 2024 incluía fechas preliminares. La actualización de ensayos de octubre de 2026 revisó la previsión del primer vuelo. La ficha histórica de SPARK no indica que se acepten solicitudes hoy.', 'tests'],
    ],
    sources: ['spark', 'tests'],
  },
];

export const milestones = [
  ['07 oct 2023', 'MIURA 1 alcanza 46 km sobre el Atlántico', 'sn1', 'miura-1'],
  ['27 jun 2024', 'PLD Space anuncia SPARK', 'spark', 'spark'],
  ['Feb 2026', 'Sateliot contrata el lanzamiento de dos Tritó', 'sat', 'miura-5'],
  ['05 jun 2026', 'La ESA muestra la modulación de empuje del TEPREL-C', 'throttle', 'miura-5'],
  ['Jul 2026', 'PLD Space califica la presurización de los tanques', 'five', 'miura-5'],
  ['27 ago 2026', 'La ESA publica los primeros contratos del European Launcher Challenge', 'esa', 'miura-9'],
  ['19 oct 2026', 'Comienzan los ensayos de sistema de MIURA 5', 'tests', 'miura-5'],
  ['02 dic 2026', 'PLD Space explica la transición de MIURA 5 a MIURA 9 y Next', 'scale', 'miura-9'],
  ['16 dic 2026', 'PLD Space publica el encendido de 120 segundos del TEPREL-C', 'hotFire', 'miura-5'],
];

export const testCampaigns = [
  ['Propulsión', '16 dic 2026', 'Encendido realizado', 'TEPREL-C · Primera etapa',
    'PLD Space publicó un encendido de 120 segundos de un motor en banco. La primera etapa está diseñada para llevar cinco. El vídeo documenta una prueba individual dentro de la campaña de calificación.', 'hotFire'],
  ['Propulsión', '19 oct 2026', 'Campaña iniciada', 'TEPREL-C Vac · Segunda etapa',
    'PLD Space comunicó el inicio de las pruebas de las primeras unidades en configuración de vuelo de ambas variantes. El motor de vacío tiene una tobera distinta. Los 120 segundos del vídeo corresponden al motor de primera etapa.', 'tests'],
  ['Propulsión', '19 oct 2026', 'Pruebas realizadas', 'Turbobombas y generadores de gas',
    'El equipo ensayó estos componentes por separado y probó modelos de calificación integrados. Los resultados sirvieron para preparar los motores en configuración de vuelo.', 'tests'],
  ['Propulsión', '05 jun 2026', 'Ensayo realizado', 'Modulación de empuje del TEPREL-C',
    'La ESA publicó imágenes de una prueba para estudiar cómo variar el empuje del motor. El objetivo es controlar la primera etapa durante futuras reentradas. El ensayo se hizo en tierra y el retorno en vuelo queda por demostrar.', 'throttle'],
  ['Sistemas', '19 oct 2026', 'Campaña iniciada', 'Segunda etapa integrada',
    'La unidad de ensayo reúne estructura, alimentación, propulsión y aviónica. La campaña estudia cómo funcionan juntos. La comunicación de octubre describe el inicio de las pruebas de sistema.', 'tests'],
  ['Sistemas', 'Jul 2026', 'Sistema calificado', 'Presurización de los tanques',
    'La campaña comprobó el control de la presión con caudales nominales de propelente, incluida la respuesta conjunta de la electrónica y el software de vuelo.', 'five'],
  ['Estructuras', '19 oct 2026', 'Ensayos completados', 'Separación de etapas',
    'En Teruel se verificaron las conexiones entre las etapas, las órdenes de separación y su secuencia temporal. La separación que muestra el simulador orbital sigue siendo ilustrativa.', 'tests'],
  ['Estructuras', '19 oct 2026', 'Ensayos completados', 'Cofia de la carga útil',
    'PLD Space completó las campañas de dos modelos de calificación de la cofia e incorporó los resultados al diseño de vuelo.', 'tests'],
  ['Estructuras', '2025', 'Pruebas realizadas', 'Tanques e interetapa',
    'La validación de estructuras metálicas y compuestas incluyó ensayos a temperatura ambiente y criogénica, además de pruebas de compresión y flexión.', 'structures'],
  ['Recuperación', 'Abr 2019', 'Ensayo realizado', 'Caída de un demostrador',
    'Un helicóptero soltó un demostrador de primera etapa sobre el mar para estudiar el descenso con paracaídas y la recuperación. El vídeo de la ESA corresponde a ese prototipo.', 'drop'],
];
