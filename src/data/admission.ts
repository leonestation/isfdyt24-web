// Inscripción 2027 — aviso oficial vigente (inscripción a ingresantes).
// Todas las carreras participan. La inscripción es solo presencial.
export const admission = {
  cycle: '2027',
  opens: 'Lunes 24 de noviembre de 2026',
  shifts: [
    { label: 'Mañana', hours: '9 a 11 h' },
    { label: 'Tarde', hours: '14 a 16 h' },
    { label: 'Vespertino', hours: '19 a 21 h' },
  ],
  recess: 'Sin atención del 30/12/2026 al 11/02/2027. Reapertura desde el 12/02/2027.',
  mode: 'Solo presencial, en la sede del instituto.',
  // Planilla de inscripción 2027 (PDF, 3 págs., 556.280 B): formulario
  // "Solicitud de inscripción — Educación Superior", verificado por
  // renderizado el 02/12/2026. Copia en public/assets/planes/.
  planillaPdf: '/assets/planes/planilla-inscripcion-2027.pdf',
  documents: [
    { text: 'DNI original y copia.' },
    { text: 'Título secundario original y copia, o certificado de título en trámite / constancia de alumno regular.' },
    { text: '3 fotos carnet 4×4.' },
    { text: 'Planilla de inscripción (se completa y se entrega en la sede).', href: '/assets/planes/planilla-inscripcion-2027.pdf' },
    { text: 'Cuota de Cooperadora: $50.000 por año, pagadera en forma completa o fraccionada.' },
  ] as { text: string; href?: string }[],
  // Inscripción en 3 pasos numerados (patrón CBC). El 4.º paso original
  // (confirmar la inscripción) quedó dentro del paso 3: es parte del
  // mismo trámite presencial, no un paso aparte.
  steps: [
    { n: '01', title: 'Elegí tu carrera', text: 'Revisá la oferta académica y el plan de estudios de cada carrera. Todas las carreras abren inscripción 2027, todas gratuitas.' },
    { n: '02', title: 'Prepará la documentación', text: 'DNI original y copia, título secundario (o certificado en trámite / constancia de alumno regular), 3 fotos carnet 4×4 y la planilla de inscripción. La cuota de Cooperadora es de $50.000 por año, pagadera en forma completa o fraccionada.' },
    { n: '03', title: 'Acercate a la sede', text: 'Inscripción SOLO presencial, desde el 24/11/2026: mañana 9–11, tarde 14–16, vespertino 19–21, en Pasaje Crámer 471, Bernal. Guardá el comprobante de inscripción y consultá en Secretaría los pasos siguientes y las reuniones informativas de diciembre. Sin atención del 30/12/2026 al 11/02/2027; reapertura desde el 12/02/2027.' },
  ],
  // Segmentación por perfil (acordeones). Solo los dos perfiles con
  // documentación verificada en el aviso oficial: no se inventan
  // perfiles (p. ej. mayores de 25) sin confirmación de Secretaría.
  profiles: [
    { title: 'Título secundario en mano', text: 'Llevá el título original y una copia, junto con DNI original y copia, 3 fotos carnet 4×4 y la planilla de inscripción. La cuota de Cooperadora es de $50.000 por año, pagadera en forma completa o fraccionada.' },
    { title: 'Título en trámite o alumno regular', text: 'Podés inscribirte con el certificado de título en trámite o la constancia de alumno regular. Llevá el original y una copia, además de DNI original y copia, 3 fotos carnet 4×4 y la planilla.' },
  ],
  faq: [
    {
      q: '¿La inscripción es online?',
      a: 'No. La inscripción a ingresantes 2027 es solo presencial, en la sede del instituto (Pasaje Crámer 471, Bernal).',
    },
    {
      q: '¿Qué pasa si todavía no tengo el título secundario?',
      a: 'Podés inscribirte con el certificado de título en trámite o la constancia de alumno regular. Llevá el original y una copia.',
    },
    {
      q: '¿La cooperadora se paga en una sola vez?',
      a: 'No. La cuota anual de $50.000 puede pagarse en forma completa o fraccionada. El pago se realiza en la sede; esta web no publica datos bancarios.',
    },
    {
      q: '¿Hay atención durante el receso de verano?',
      a: 'No hay atención del 30/12/2026 al 11/02/2027. La inscripción reabre desde el 12/02/2027.',
    },
    {
      q: '¿Análisis de Sistemas abre inscripción 2027?',
      a: 'Sí. La Tecnicatura Superior en Análisis de Sistemas (Res. 6790/19) forma parte de la oferta con inscripción 2027, turno vespertino.',
    },
    {
      q: '¿Ciencia de Datos e Inteligencia Artificial abre inscripción 2027?',
      a: 'Sí. La nueva Tecnicatura Superior en Ciencia de Datos e Inteligencia Artificial abre en 2027, turno vespertino, con inscripción desde el 24/11/2026. Charla informativa: miércoles 16/12 a las 19:00. El plan oficial (RESOC-2022-2730-GDEBA-DGCYE) es de 1.408 horas reloj en 3 años; está completo en la ficha de la carrera.',
    },
    {
      q: '¿Las carreras son gratuitas?',
      a: 'Sí. Es educación superior pública, gratuita y estatal. Solo se abona la cuota anual de Cooperadora.',
    },
  ],
} as const;
