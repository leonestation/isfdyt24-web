// Novedades reales, con fecha y fuente. No se inventan noticias.
// Las fotos no se incluyen: no hay material fotográfico autorizado
// para publicar en este sitio.
export interface NewsItem {
  slug: string;
  date: string;
  dateLabel: string;
  /** Mes y año derivados de dateLabel (sin el día): para la miniatura de
      fecha, donde el día ya va como numeral. No es dato nuevo. */
  dateShort: string;
  title: string;
  excerpt: string;
  body: string[];
  source: string;
  sourceUrl: string;
}

export const news: NewsItem[] = [
  {
    slug: 'nueva-tecnicatura-ciencia-de-datos-ia-2027',
    date: '2026-11-27',
    dateLabel: '27 de noviembre de 2026',
    dateShort: 'noviembre de 2026',
    title: 'Nueva tecnicatura: Ciencia de Datos e Inteligencia Artificial, apertura 2027',
    excerpt:
      'A partir de 2027 el instituto suma la Tecnicatura Superior en Ciencia de Datos e Inteligencia Artificial, de 3 años y turno vespertino.',
    body: [
      'A partir de 2027, el ISFDyT N.º 24 incorpora una nueva propuesta de formación: la Tecnicatura Superior en Ciencia de Datos e Inteligencia Artificial, de 3 años y turno vespertino.',
      'La inscripción 2027 está abierta desde el 24/11/2026, solo presencial. La charla informativa para ingresantes es el miércoles 16 de diciembre a las 19:00. El plan oficial es el diseño curricular RESOC-2022-2730-GDEBA-DGCYE (rectificado en 2025): 1.408 horas reloj en 6 cuatrimestres, con prácticas profesionalizantes desde el primer año. El plan completo, año por año, está en la ficha de la carrera.',
    ],
    source: 'Sitio oficial del instituto',
    sourceUrl:
      'https://isfdyt24-bue.infd.edu.ar/sitio/tecnicatura-superior-en-ciencia-de-datos-e-inteligencia-artificial/',
  },
  {
    slug: 'biblioteca-beatriz-ardito-carlos-hodl',
    date: '2026-08-21',
    dateLabel: '21 de agosto de 2026',
    dateShort: 'agosto de 2026',
    title: 'La biblioteca ya tiene nombre: “Biblioteca Beatriz Ardito y Carlos Hödl”',
    excerpt:
      'La biblioteca del instituto fue nombrada en honor a dos referentes de su historia, con acto y placa en la sede de Bernal.',
    body: [
      'La biblioteca del ISFDyT N.º 24 recibió su nombre oficial: “Biblioteca Beatriz Ardito y Carlos Hödl”.',
      'La imposición del nombre se comunicó por los canales institucionales de la biblioteca en agosto de 2026. La biblioteca atiende de lunes a viernes de 9 a 21:30 y su catálogo está disponible en línea.',
    ],
    source: 'Instagram @bibliotecaisfdyt24',
    sourceUrl: 'https://www.instagram.com/bibliotecaisfdyt24/',
  },
  {
    slug: 'semana-de-la-memoria-2026',
    date: '2026-03-24',
    dateLabel: '24 de marzo de 2026',
    dateShort: 'marzo de 2026',
    title: 'Semana de la Memoria: cierre con actividades el 26 y 27 de marzo',
    excerpt:
      'El instituto participó de la Semana de la Memoria con actividades de cierre los días 26 y 27 de marzo de 2026.',
    body: [
      'En el marco de la Semana de la Memoria, el ISFDyT N.º 24 realizó actividades de cierre los días 26 y 27 de marzo de 2026.',
      'La convocatoria y la cobertura se publicaron en la prensa local de Quilmes.',
    ],
    source: 'Perspectiva Sur',
    sourceUrl: 'https://isfdyt24-bue.infd.edu.ar/sitio/',
  },
  {
    slug: 'uniendo-voces-radioteatro-unq',
    date: '2025-10-31',
    dateLabel: '31 de octubre de 2025',
    dateShort: 'octubre de 2025',
    title: '“Uniendo Voces”: radioteatro junto a la Universidad Nacional de Quilmes',
    excerpt:
      'Estudiantes del instituto y la UNQ produjeron un radioteatro en el marco del proyecto asociativo “Uniendo Voces”.',
    body: [
      'El proyecto “Uniendo Voces”, de trabajo asociativo entre el ISFDyT N.º 24 y la Universidad Nacional de Quilmes, presentó un radioteatro con participación de estudiantes del instituto.',
      'La producción fue difundida por la UNQ el 31 de octubre de 2025.',
    ],
    source: 'Universidad Nacional de Quilmes',
    sourceUrl: 'https://www.unq.edu.ar/noticias/un-ano-mas-de-trabajo-asociativo-entre-el-isfdyt-24-y-el-proyecto-uniendo-voces-de-la-unq/',
  },
  {
    slug: 'nuevas-aulas-biblioteca-2024',
    date: '2024-08-22',
    dateLabel: '22 de agosto de 2024',
    dateShort: 'agosto de 2024',
    title: 'Se inauguraron dos aulas, la biblioteca y sanitarios nuevos',
    excerpt:
      'Tras una espera de 25 años, el instituto inauguró dos aulas, biblioteca y sanitarios, en un acto con autoridades municipales y educativas.',
    body: [
      'El 22 de agosto de 2024 se inauguraron dos aulas, la biblioteca y sanitarios en el ISFDyT N.º 24, obras esperadas por la comunidad educativa desde hacía 25 años.',
      'El acto contó con la presencia de autoridades municipales y de la Dirección General de Cultura y Educación.',
    ],
    source: 'Municipalidad de Quilmes',
    sourceUrl: 'https://www.quilmes.gov.ar/noticias/noticia.php?id_noti=5347',
  },
  {
    slug: 'ampliacion-edilicia-2022',
    date: '2022-11-10',
    dateLabel: '10 de noviembre de 2022',
    dateShort: 'noviembre de 2022',
    title: 'Ampliación edilicia: cinco aulas, sanitarios y sala de Preceptoría',
    excerpt:
      'Se inauguró la ampliación del edificio: un ala superior con cinco aulas, sanitarios y sala de Preceptoría, para una comunidad de más de 3.400 estudiantes.',
    body: [
      'El 10 de noviembre de 2022 se inauguró la ampliación del edificio del ISFDyT N.º 24: un ala superior con cinco aulas, sanitarios y sala de Preceptoría.',
      'La comunidad educativa del instituto superaba entonces los 3.400 estudiantes.',
    ],
    source: 'Municipalidad de Quilmes',
    sourceUrl: 'https://www.quilmes.gov.ar/noticias/noticia.php?id_noti=4307',
  },
];

export const newsBySlug = (slug: string) => news.find((n) => n.slug === slug);
