// Calendario académico — hitos reales verificados. Solo se publican fechas
// confirmadas por el instituto; lo que no tiene fecha publicada se marca
// explícitamente como "A confirmar" y no se le inventa una.
// Fuentes: aviso oficial de inscripción 2027, régimen de mesas (RAM Res.
// 4196/24), páginas oficiales de cada carrera (charlas informativas
// 14–18/12/2026, publicadas 02/12/2026) y comunicaciones institucionales.
// Sin fecha de inicio de clases publicada a la fecha de esta versión.
// Educación Primaria: sin charla publicada por el instituto a la fecha.
export interface Milestone {
  id: string;
  title: string;
  /** Fecha ISO de inicio; vacía cuando no hay fecha publicada. */
  start: string;
  /** Fecha ISO de fin (inclusiva); vacía para hitos de un solo día. */
  end: string;
  /** Fecha tal como se muestra en la tabla. */
  label: string;
  kind: 'inscripcion' | 'mesas' | 'receso' | 'informativa' | 'reapertura' | 'pendiente';
  note: string;
  /**
   * Hito de mes completo sin fechas concretas por día (ej.: mesas de
   * diciembre): se lista en la tabla de hitos pero NO pinta todos los
   * días del mes en la grilla del calendario.
   */
  monthWide?: boolean;
}

export const milestones: Milestone[] = [
  {
    id: 'apertura-inscripcion',
    title: 'Apertura de inscripción 2027',
    start: '2026-11-24',
    end: '',
    label: '24/11/2026',
    kind: 'inscripcion',
    note: 'Mañana 9–11, tarde 14–16, vespertino 19–21 h. Solo presencial, en Pasaje Crámer 471, Bernal. Todas las carreras participan.',
  },
  {
    id: 'mesas-diciembre',
    title: 'Mesas de examen · Diciembre 2026',
    start: '2026-12-01',
    end: '2026-12-31',
    label: 'Diciembre 2026',
    kind: 'mesas',
    monthWide: true,
    note: 'Regulares por S.A.D.I.S. hasta 48 hs hábiles antes; libres presencial con preceptoría. El día del examen, DNI y libreta. Cronogramas por carrera en el portal oficial.',
  },
  {
    id: 'charla-inicial-14-12',
    title: 'Reuniones informativas por carrera · 14/12',
    start: '2026-12-14',
    end: '',
    label: '14/12/2026',
    kind: 'informativa',
    note: 'Educación Inicial, turno mañana: 10:00.',
  },
  {
    id: 'charla-15-12',
    title: 'Reuniones informativas por carrera · 15/12',
    start: '2026-12-15',
    end: '',
    label: '15/12/2026',
    kind: 'informativa',
    note: 'Educación Inicial, turno tarde: 15:00. Matemática, turno mañana: 10:00. Análisis de Sistemas, turno vespertino: 19:00.',
  },
  {
    id: 'charla-16-12',
    title: 'Reuniones informativas por carrera · 16/12',
    start: '2026-12-16',
    end: '',
    label: '16/12/2026',
    kind: 'informativa',
    note: 'Ciencias Naturales (Biología, Física, Química), turno mañana: 10:00. Ciencia de Datos e Inteligencia Artificial, turno vespertino: 19:00.',
  },
  {
    id: 'charla-17-12',
    title: 'Reuniones informativas por carrera · 17/12',
    start: '2026-12-17',
    end: '',
    label: '17/12/2026',
    kind: 'informativa',
    note: 'Matemática, turno vespertino: 18:00 (el turno tarde elige entre esta charla y la de la mañana del 15/12). Ciencias Naturales, turno vespertino: 19:00 (el turno tarde elige entre esta charla y la de la mañana del 16/12).',
  },
  {
    id: 'charla-ingles-18-12',
    title: 'Reuniones informativas por carrera · 18/12',
    start: '2026-12-18',
    end: '',
    label: '18/12/2026',
    kind: 'informativa',
    note: 'Idioma Inglés: mañana 10:00, tarde 16:00, vespertino 19:00. Educación Primaria: sin fecha publicada por el instituto a la fecha.',
  },
  {
    id: 'receso-verano',
    title: 'Receso de verano · Sin atención',
    start: '2026-12-30',
    end: '2027-02-11',
    label: '30/12/2026 – 11/02/2027',
    kind: 'receso',
    note: 'Sin atención en el instituto durante el receso.',
  },
  {
    id: 'reapertura-inscripcion',
    title: 'Reapertura de inscripción',
    start: '2027-02-12',
    end: '',
    label: '12/02/2027',
    kind: 'reapertura',
    note: 'La inscripción 2027 reabre desde el 12 de febrero de 2027.',
  },
  {
    id: 'inicio-clases',
    title: 'Inicio del ciclo lectivo 2027',
    start: '',
    end: '',
    label: 'A confirmar',
    kind: 'pendiente',
    note: 'La fecha de inicio de clases la confirma Secretaría; no está publicada en el aviso oficial vigente.',
  },
];

/** Meses que cubre el calendario interactivo (año, mes 0-indexado). */
export const calendarMonths = [
  { year: 2026, month: 10, label: 'Noviembre 2026' },
  { year: 2026, month: 11, label: 'Diciembre 2026' },
  { year: 2027, month: 0, label: 'Enero 2027' },
  { year: 2027, month: 1, label: 'Febrero 2027' },
  { year: 2027, month: 2, label: 'Marzo 2027' },
];
