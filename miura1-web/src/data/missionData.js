// Confirmed outcomes are separate from illustrative animation keyframes.
export const flightEvents = { start: -10, ignition: -2, liftoff: 0, cutoff: 103, apogee: 170, descent: 205, recovery: 285, end: 306 };
export const missionData = {
  id: 'miura1-sn1', name: 'MIURA 1', flight: 'SN1 · TEST FLIGHT 01',
  date: '7 OCTUBRE 2023', launchUTC: '2023-10-07T00:19:00Z',
  site: 'El Arenosillo · Huelva', apogeeKm: 46, duration: flightEvents.end,
  vehicle: { height: 12.5, diameter: 0.7, stages: 1, propellant: 'LOX / queroseno' },
  animation: flightEvents,
  // Illustrative SI parameters calibrated to the published apogee and flight duration.
  airbrakes: { start: flightEvents.descent, openingSeconds: 9, drag: 0.00011, status: 'illustrative' },
  dynamics: { gravity: 9.7, scaleHeight: 8000, drag: 0.0001937735759, chuteDrag: 0.006, pitchStart: 8 },
  recovery: { inflationSeconds: 4, canopyDiameterM: 6, status: 'illustrative' },
  route: { downrangeM: 40000, bearingDeg: 225, status: 'illustrative' },
  sources: [
    { title: 'PLD Space · Vídeo del primer vuelo', url: 'https://www.pldspace.com/en/miura-1.html', detail: 'Apogeo de 46 km y duración de 306 s. Referencias visuales de El Arenosillo, el mástil, las marcas del vehículo y la ignición. La geometría, los colores y los movimientos son recreaciones propias.' },
    { title: 'Diario de Huelva · Imagen del paracaídas', url: 'https://www.diariodehuelva.es/provincia/miura-pudo-recuperar-porque-hundio-mar-choque-lateral-amerizaje/20231011134641309675.html', detail: 'Fotografía de la vela abierta y declaraciones de Raúl Torres sobre el impacto lateral. No se recuperó el vehículo.' },
    { title: 'PLD Space · Ponencia A-11, ESA 2024, p. 30', url: 'https://airdrive.eventsair.com/eventsairwesteuprod/production-atpi-public/fb73eb70879540d7ad5ca763da56cf73', detail: 'Confirma el uso de aerofrenos y la apertura del paracaídas de frenado. Los tiempos son ilustrativos.' },
    { title: 'PLD Space · Primer lanzamiento', url: 'https://www.pldspace.com/clon-of-first-launch-6102025053027423', detail: 'Lanzamiento nocturno: 00:19 UTC del 7 de octubre de 2023.' },
    { title: 'PLD Space · MIURA 5', url: 'https://www.pldspace.com/miura-5.html', detail: 'Programa orbital de dos etapas. Su calendario se consulta en la fuente oficial.' },
  ],
};
export const chapters = [
  { id: 'pad', time: flightEvents.start, label: 'En la rampa', title: 'La noche que miramos arriba.', text: '7 de octubre de 2023. El Arenosillo, Huelva. Revive el vuelo de prueba de MIURA 1, el demostrador tecnológico de PLD Space.' },
  { id: 'launch', time: flightEvents.liftoff, label: 'Despegue', title: 'Todo empieza aquí.', text: 'A las 02:19, hora peninsular, MIURA 1 despega hacia el Atlántico. Una sola etapa. Un motor de oxígeno líquido y queroseno.' },
  { id: 'coast', time: flightEvents.cutoff, label: 'Vuelo libre', title: 'El impulso de una idea.', text: 'Tras la fase propulsada, el vehículo sigue una trayectoria balística. El corte de motor se sitúa de forma aproximada en esta recreación.' },
  { id: 'apogee', time: flightEvents.apogee, label: 'Apogeo', title: '46 kilómetros de historia.', text: 'El apogeo publicado por PLD Space: 46 km. Un vuelo suborbital de demostración, por debajo de la línea de Kármán de 100 km.' },
  { id: 'descent', time: flightEvents.descent, label: 'Descenso', title: 'Volver también enseña.', text: 'El descenso completa la prueba de vuelo. Los aerofrenos ayudan a estabilizar y frenar el vehículo. Su geometría y el momento de apertura son estimaciones.' },
  { id: 'recovery', time: flightEvents.recovery, label: 'Paracaídas', title: 'Frenar para regresar.', text: 'PLD Space confirmó la apertura del paracaídas de frenado. El instante, la forma y el tamaño representados aquí son estimaciones; no se afirma la recuperación del vehículo.' },
  { id: 'end', time: flightEvents.end, label: 'Atlántico', title: 'Amerizaje en el Atlántico.', text: 'Tras 306 segundos de vuelo se perdió el vehículo. PLD Space considera posible un impacto lateral y un hundimiento parcial o total.' },
];


