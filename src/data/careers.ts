// Oferta académica — datos verificados contra los diseños curriculares oficiales
// de la DGCyE (PDF oficiales). Las nóminas de unidades curriculares y las cargas
// horarias se transcribieron de esos diseños; los totales por año cierran con la
// suma de las unidades. Cuando un diseño no publica horas por unidad, la nómina
// se muestra sin carga horaria individual.
// Fuentes: Res. 4154/07, Res. 4157/07, RESOC-2025-5882-GDEBA-DGCYE,
// RESOC-2022-3605/3607/3610, Res. 1860/17 (+ anexo de caja curricular),
// Res. 6790/19 (Anexo I, IF-2019-36021554-GDEBA-CPEYTDGCYE).
// Ciencia de Datos e IA (apertura 2027): diseño RESOC-2022-2730-GDEBA-DGCYE,
// rectificado por RESOC-2025-6189-GDEBA-DGCYE (anexo IF-2025-41358439).

export interface PlanSubject {
  name: string;
  hours?: number;
}

export interface PlanYear {
  year: number;
  hours: number;
  subjects: PlanSubject[];
}

export interface Career {
  slug: string;
  index: string;
  name: string;
  title: string;
  area: string;
  areaSlug: 'docente' | 'naturales' | 'tecnica' | 'exactas' | 'lenguas';
  durationYears: number;
  resolution: string;
  totalHours?: number;
  totalHoursNote?: string;
  /** Etiqueta de carga horaria cuando no hay total publicado (ej.: 'A confirmar'). */
  hoursLabel?: string;
  turns: string[];
  free: boolean;
  description: string;
  fieldworkNote?: string;
  // Imagen de la disciplina (fotografía de estudio, sin personas).
  image?: string;
  imageCaption?: string;
  color?: string;
  plan: PlanYear[];
  planSource: string;
  // PDF original del diseño curricular (DGCyE), servido desde el sitio.
  // Ausente solo si no hay diseño publicado.
  planPdf?: string;
  planPdfLabel?: string;
  planPdf2?: string;
  planPdf2Label?: string;
  /** Carrera de apertura 2027: se marca «Nueva en 2027» en la ficha. */
  newIn2027?: boolean;
  officialUrl?: string;
}

const s = (name: string, hours?: number): PlanSubject => ({ name, hours });

/** Variantes responsive de la foto de carrera: -480/-768/-960 junto al
    original 1280 (generadas por scripts/generate-career-variants.py).
    El original queda como src (fallback) y og:image. */
export const careerImageSrcset = (image: string): string => {
  const base = image.replace(/\.webp$/, '');
  return `${base}-480.webp 480w, ${base}-768.webp 768w, ${base}-960.webp 960w, ${image} 1280w`;
};

/** Ancho renderizado de la foto en tarjeta: 1 col ≤680, 2 col ≤1120,
    3 col en container de 1320 (ver .career-cards en site.css). */
export const CAREER_CARD_SIZES =
  '(max-width: 680px) calc(100vw - 2.3rem), (max-width: 1120px) calc(50vw - 3.2rem), 425px';

/** Ancho renderizado de la foto en la ficha: container completo. */
export const CAREER_PHOTO_SIZES =
  '(max-width: 680px) calc(100vw - 2.3rem), (max-width: 1432px) calc(100vw - 8vw), 1320px';

export const careers: Career[] = [
  {
    slug: 'educacion-inicial',
    planPdf: '/assets/planes/plan-inicial-res-4154-07.pdf',
    planPdfLabel: 'Plan oficial Res. 4154/07 (PDF)',
    image: '/assets/carreras/educacion-inicial.webp',
    imageCaption: 'Rincón de aula de Nivel Inicial.',
    color: '#1769a8',
    index: '01',
    name: 'Educación Inicial',
    title: 'Profesor/a de Educación Inicial',
    area: 'Formación docente',
    areaSlug: 'docente',
    durationYears: 4,
    resolution: 'Res. 4154/07',
    totalHoursNote: 'El diseño Res. 4154/07 no publica carga horaria por unidad; la nómina se muestra sin horas individuales.',
    turns: ['Mañana', 'Tarde'],
    free: true,
    description:
      'Formación para enseñar y acompañar las primeras experiencias educativas, de la educación temprana al jardín de infantes.',
    planSource: 'Diseño curricular Res. 4154/07 (DGCyE). Nómina de unidades curriculares sin carga horaria individual publicada en el diseño.',
    plan: [
      {
        year: 1,
        hours: 0,
        subjects: [
          s('Taller de lectura, escritura y oralidad'),
          s('Taller de pensamiento lógico matemático'),
          s('Taller de definición institucional'),
          s('Filosofía'),
          s('Didáctica General'),
          s('Pedagogía'),
          s('Análisis del mundo contemporáneo'),
          s('Psicología del desarrollo y del aprendizaje I'),
          s('Educación temprana'),
          s('Corporeidad y Motricidad'),
          s('Campo de la Práctica Docente I (Herramientas y Práctica en terreno)'),
        ],
      },
      {
        year: 2,
        hours: 0,
        subjects: [
          s('Teorías sociopolíticas y educación'),
          s('Didáctica y Currículum de Nivel Inicial'),
          s('Psicología del desarrollo y del aprendizaje II'),
          s('Psicología social e institucional'),
          s('Cultura, comunicación y educación'),
          s('Educación Plástica'),
          s('Didáctica de Prácticas del Lenguaje y la Literatura'),
          s('Didáctica de las Ciencias Sociales'),
          s('Didáctica de las Ciencias Naturales'),
          s('Didáctica de la Matemática'),
          s('Campo de la Práctica Docente II (Herramientas y Práctica en terreno)'),
          s('Taller de Formación Opcional (T.F.O.)'),
        ],
      },
      {
        year: 3,
        hours: 0,
        subjects: [
          s('Historia y prospectiva de la educación'),
          s('Políticas, legislación y administración del trabajo escolar'),
          s('Juego y desarrollo infantil'),
          s('Medios audiovisuales, TIC´s y educación'),
          s('Educación Musical'),
          s('Educación Física Escolar'),
          s('Taller de Literatura infantil'),
          s('Taller de Ciencias Sociales'),
          s('Taller de Ciencias Naturales'),
          s('Taller de Matemática'),
          s('Producción de materiales y objetos lúdicos'),
          s('Campo de la Práctica Docente III (Herramientas y Práctica en terreno)'),
          s('Taller de Formación Opcional (T.F.O.)'),
        ],
      },
      {
        year: 4,
        hours: 0,
        subjects: [
          s('Reflexión filosófica de la educación'),
          s('Dimensión ético-política de la praxis docente'),
          s('Educación en y para la Salud'),
          s('Ateneo de Prácticas del Lenguaje y la Literatura'),
          s('Ateneo de Matemática'),
          s('Ateneo de Naturaleza y Sociedad'),
          s('Ateneo de nuevas expresiones estéticas'),
          s('Campo de la Práctica Docente IV (Herramientas y Práctica en terreno)'),
        ],
      },
    ],
  },
  {
    slug: 'educacion-primaria',
    planPdf: '/assets/planes/plan-primaria-res-4157-07.pdf',
    planPdfLabel: 'Plan oficial Res. 4157/07 (PDF)',
    image: '/assets/carreras/educacion-primaria.webp',
    imageCaption: 'Aula de Nivel Primario.',
    color: '#1769a8',
    index: '02',
    name: 'Educación Primaria',
    title: 'Profesor/a de Educación Primaria',
    area: 'Formación docente',
    areaSlug: 'docente',
    durationYears: 4,
    resolution: 'Res. 4157/07',
    totalHours: 2880,
    totalHoursNote: '672 + 704 + 704 + 640 hs por año, más 160 hs de Trayectos Formativos Opcionales.',
    turns: ['Mañana', 'Vespertino'],
    free: true,
    description:
      'Formación docente para la enseñanza en el nivel primario, con prácticas en instituciones educativas desde el primer año.',
    planSource: 'Diseño curricular Res. 4157/07 (DGCyE), caja curricular por año.',
    plan: [
      {
        year: 1,
        hours: 672,
        subjects: [
          s('Taller de lectura, escritura y oralidad', 64),
          s('Taller de pensamiento lógico matemático', 64),
          s('Taller de definición institucional', 64),
          s('Filosofía', 64),
          s('Didáctica General', 64),
          s('Pedagogía', 64),
          s('Análisis del mundo contemporáneo', 32),
          s('Psicología del desarrollo y del aprendizaje I', 64),
          s('Corporeidad y Motricidad', 32),
          s('Arte y educación', 64),
          s('Taller Integrador Interdisciplinario: Ciudad educadora', 32),
          s('Herramientas: Educación social y estrategias de educación popular', 32),
          s('Práctica en terreno: Experiencia social en espacios y organizaciones de la comunidad', 32),
        ],
      },
      {
        year: 2,
        hours: 704,
        subjects: [
          s('Teorías sociopolíticas y educación', 64),
          s('Didáctica y currículum de Nivel Primario', 64),
          s('Psicología del desarrollo y del aprendizaje II', 64),
          s('Psicología social e institucional', 32),
          s('Cultura, comunicación y educación', 32),
          s('Educación artística', 64),
          s('Didáctica de Prácticas del Lenguaje y la Literatura I', 64),
          s('Didáctica de las Ciencias Sociales I', 64),
          s('Didáctica de las Ciencias Naturales I', 64),
          s('Didáctica de la Matemática I', 64),
          s('Taller Integrador Interdisciplinario: Espacio escolar y realidad educativa', 32),
          s('Herramientas: Aproximación y análisis cualitativo institucional', 32),
          s('Práctica en terreno: En instituciones educativas', 64),
        ],
      },
      {
        year: 3,
        hours: 704,
        subjects: [
          s('Historia y prospectiva de la educación', 64),
          s('Políticas, legislación y administración del trabajo escolar', 64),
          s('Configuraciones culturales del sujeto educativo de Primaria', 32),
          s('Medios audiovisuales, TIC´s y educación', 32),
          s('Educación Física escolar', 64),
          s('Didáctica de Prácticas del Lenguaje y la Literatura II', 64),
          s('Didáctica de las Ciencias Sociales II', 64),
          s('Didáctica de las Ciencias Naturales II', 64),
          s('Didáctica de la Matemática II', 64),
          s('Taller Integrador Interdisciplinario: Relación educativa', 32),
          s('Herramientas: Investigación en y para la acción educativa', 32),
          s('Práctica en terreno: En el aula, en el nivel de formación', 128),
        ],
      },
      {
        year: 4,
        hours: 640,
        subjects: [
          s('Reflexión filosófica de la educación', 32),
          s('Dimensión ético-política de la praxis docente', 32),
          s('Pedagogía crítica de las diferencias', 32),
          s('Ateneo de Prácticas del Lenguaje y la Literatura', 64),
          s('Ateneo de Ciencias Sociales', 64),
          s('Ateneo de Ciencias Naturales', 64),
          s('Ateneo de Matemática', 64),
          s('Taller Integrador Interdisciplinario: Posicionamiento docente', 32),
          s('Práctica en terreno: En el aula, en el nivel de formación', 256),
        ],
      },
    ],
  },
  {
    slug: 'matematica',
    planPdf: '/assets/planes/plan-matematica-res-5882-25.pdf',
    planPdfLabel: 'Plan oficial RESOC-2025-5882 (PDF)',
    index: '03',
    name: 'Matemática',
    title: 'Profesor/a de Matemática',
    area: 'Ciencias exactas',
    areaSlug: 'exactas',
    durationYears: 4,
    resolution: 'RESOC-2025-5882-GDEBA-DGCYE',
    totalHours: 2848,
    totalHoursNote: '2.784 hs (608 + 704 + 736 + 736 por año) más 64 hs de Unidades Curriculares Optativas (UCO). El plan nuevo rige desde el ciclo 2026 para 1.er año; el plan anterior (Res. 1861/17) continúa para 2.º a 4.º año.',
    turns: ['Mañana', 'Tarde', 'Vespertino'],
    free: true,
    description:
      'Formación docente en matemática y pensamiento lógico, con didáctica específica, análisis, geometría, álgebra y práctica docente en escuelas.',
    image: '/assets/carreras/matematica-gen.webp',
    imageCaption: 'Pizarra con geometría.',
    color: '#0a2b4c',
    planSource: 'Diseño curricular RESOC-2025-5882-GDEBA-DGCYE (DGCyE), estructura curricular por año.',
    plan: [
      {
        year: 1,
        hours: 608,
        subjects: [
          s('Pedagogía', 64),
          s('Educación y transformaciones sociales contemporáneas', 64),
          s('Educación Sexual Integral', 32),
          s('Taller de resolución de problemas aritméticos', 32),
          s('Introducción a la probabilidad y a la estadística', 32),
          s('Modelos funcionales', 64),
          s('Geometría I', 128),
          s('Introducción al álgebra', 64),
          s('Práctica Docente I (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 2,
        hours: 704,
        subjects: [
          s('Didáctica y currículum', 64),
          s('Psicología del aprendizaje', 64),
          s('Análisis de las instituciones educativas', 32),
          s('Cultura digital y educación', 32),
          s('Didáctica de la matemática I', 32),
          s('Seminario de enseñanza de la aritmética y el álgebra', 32),
          s('Análisis matemático I', 128),
          s('Geometría II', 64),
          s('Álgebra I', 128),
          s('Práctica Docente II (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 3,
        hours: 736,
        subjects: [
          s('Política educativa argentina', 64),
          s('Problemas filosóficos de la educación', 64),
          s('Trayectorias educativas', 32),
          s('Didáctica de la matemática II', 64),
          s('Análisis matemático II', 64),
          s('Geometría III', 64),
          s('Álgebra II', 64),
          s('Probabilidad y estadística', 64),
          s('Seminario de enseñanza de la geometría', 32),
          s('Práctica Docente III (Taller 64 hs + Terreno 128 hs)', 192),
          s('La enseñanza de la matemática como práctica situada I (Ateneo)', 32),
        ],
      },
      {
        year: 4,
        hours: 736,
        subjects: [
          s('Pensamiento político pedagógico latinoamericano', 64),
          s('Políticas inclusivas y propuestas pedagógicas igualitarias', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Didáctica de la matemática III', 64),
          s('Modelos matemáticos en las ciencias', 64),
          s('Seminario de física asociada a la matemática', 64),
          s('Historia y epistemología de la matemática', 128),
          s('Seminario de enseñanza de las funciones', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Práctica Docente IV (Taller 64 hs + Terreno 128 hs)', 192),
          s('La enseñanza de la matemática como práctica situada II (Ateneo)', 32),
        ],
      },
    ],
  },
  {
    slug: 'biologia',
    planPdf: '/assets/planes/plan-biologia-res-3605-22.pdf',
    planPdfLabel: 'Plan oficial RESOC-2022-3605 (PDF)',
    index: '04',
    name: 'Biología con Trayecto en Ciencias Naturales',
    title: 'Profesor/a de Biología',
    area: 'Ciencias naturales',
    areaSlug: 'naturales',
    durationYears: 4,
    resolution: 'RESOC-2022-3605-GDEBA-DGCYE (modif. RESOC-2023-3209)',
    totalHours: 2944,
    totalHoursNote: '672 + 736 + 768 + 768 hs por año, más 64 hs de Unidad Curricular Optativa (UCO). Tronco común en 1.er y 2.º año; orientación en Biología desde 3.er año.',
    turns: ['Consultar en Secretaría'],
    free: true,
    description:
      'Formación docente en biología y ciencias naturales, con tronco común los dos primeros años y orientación en Biología desde tercer año.',
    image: '/assets/carreras/biologia.webp',
    imageCaption: 'Laboratorio de Biología.',
    color: '#2e7d5b',
    planSource: 'Diseño curricular RESOC-2022-3605-GDEBA-DGCYE (DGCyE), estructura curricular por año.',
    plan: [
      {
        year: 1,
        hours: 672,
        subjects: [
          s('Pedagogía', 64),
          s('Educación y transformaciones sociales contemporáneas', 64),
          s('Educación Sexual Integral', 32),
          s('Cultura digital y educación', 32),
          s('Matemática y Ciencias Naturales I', 64),
          s('Introducción a la Física y elementos de astronomía', 96),
          s('Química y Actividad experimental I', 96),
          s('Introducción a los sistemas biológicos', 96),
          s('Práctica Docente I (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 2,
        hours: 736,
        subjects: [
          s('Didáctica y currículum', 64),
          s('Psicología del aprendizaje', 64),
          s('Análisis de las instituciones educativas', 32),
          s('Pensamiento político pedagógico latinoamericano', 64),
          s('Fisicoquímica de sistemas biológicos', 96),
          s('Introducción a la biología celular y molecular', 64),
          s('Fundamentos de evolución y biodiversidad', 96),
          s('Didáctica de las Ciencias Naturales', 64),
          s('Ciencias de la Tierra', 32),
          s('Educación Ambiental', 32),
          s('Práctica Docente II (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 3,
        hours: 768,
        subjects: [
          s('Política educativa argentina', 64),
          s('Problemas filosóficos de la educación', 64),
          s('Trayectorias educativas de jóvenes y adultos', 32),
          s('Química Biológica', 64),
          s('Biología de Plantas y Algas', 64),
          s('Biología de los Animales', 96),
          s('Biología humana y Salud', 96),
          s('Biología celular', 32),
          s('Didáctica de la Biología', 64),
          s('Biología de microorganismos y hongos', 32),
          s('Práctica Docente III (Taller 64 hs + Terreno 96 hs)', 160),
        ],
      },
      {
        year: 4,
        hours: 768,
        subjects: [
          s('Reflexión filosófico-política de la práctica docente', 64),
          s('Derechos, interculturalidad y ciudadanía', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Historia y epistemología de la Biología', 64),
          s('Evolución', 64),
          s('Genética', 96),
          s('Ecología', 96),
          s('Didáctica de la Biología e investigación educativa', 64),
          s('Educación y salud', 32),
          s('Problemas socio-ambientales', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Práctica Docente IV (Taller 64 hs + Terreno 96 hs)', 160),
        ],
      },
    ],
  },
  {
    slug: 'fisica',
    planPdf: '/assets/planes/plan-fisica-res-3607-22.pdf',
    planPdfLabel: 'Plan oficial RESOC-2022-3607 (PDF)',
    index: '05',
    name: 'Física con Trayecto en Ciencias Naturales',
    title: 'Profesor/a de Física',
    area: 'Ciencias naturales',
    areaSlug: 'naturales',
    durationYears: 4,
    resolution: 'RESOC-2022-3607-GDEBA-DGCYE',
    totalHours: 2944,
    totalHoursNote: '672 + 736 + 768 + 768 hs por año, más 64 hs de Unidad Curricular Optativa (UCO). Tronco común en 1.er y 2.º año; orientación en Física desde 3.er año.',
    turns: ['Consultar en Secretaría'],
    free: true,
    description:
      'Formación docente en física y ciencias naturales, con tronco común los dos primeros años y orientación en Física desde tercer año.',
    image: '/assets/carreras/fisica.webp',
    imageCaption: 'Mesa de experimentos de Física.',
    color: '#2e7d5b',
    planSource: 'Diseño curricular RESOC-2022-3607-GDEBA-DGCYE (DGCyE), estructura curricular por año.',
    plan: [
      {
        year: 1,
        hours: 672,
        subjects: [
          s('Pedagogía', 64),
          s('Educación y transformaciones sociales contemporáneas', 64),
          s('Educación Sexual Integral', 32),
          s('Cultura digital y educación', 32),
          s('Matemática y Ciencias Naturales I', 64),
          s('Introducción a la Física y elementos de astronomía', 96),
          s('Química y Actividad experimental I', 96),
          s('Introducción a los sistemas biológicos', 96),
          s('Práctica Docente I (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 2,
        hours: 736,
        subjects: [
          s('Didáctica y currículum', 64),
          s('Psicología del aprendizaje', 64),
          s('Análisis de las instituciones educativas', 32),
          s('Pensamiento político pedagógico latinoamericano', 64),
          s('Didáctica de las Ciencias naturales', 64),
          s('Fundamentos y Modelos de la Mecánica Clásica', 96),
          s('Química y la Actividad experimental 2', 96),
          s('Actividades Experimentales de CyT escolar', 32),
          s('Ciencias de la tierra', 32),
          s('Matemática y Cs Naturales 2', 64),
          s('Práctica Docente II (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 3,
        hours: 768,
        subjects: [
          s('Política educativa argentina', 64),
          s('Problemas filosóficos de la educación', 64),
          s('Trayectorias educativas de jóvenes y adultos', 32),
          s('Didáctica de la Física', 64),
          s('Astronomía', 32),
          s('Ondas y óptica', 96),
          s('Termodinámica', 64),
          s('Electromagnetismo', 96),
          s('Matemática asociada a la Física', 96),
          s('Práctica docente III (Taller 64 hs + Terreno 96 hs)', 160),
        ],
      },
      {
        year: 4,
        hours: 768,
        subjects: [
          s('Reflexión filosófico-política de la práctica docente', 64),
          s('Derechos, interculturalidad y ciudadanía', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Enseñanza de la Física y sus problemas', 64),
          s('Historia y epistemología de la Física', 64),
          s('Física Cuántica, Atómica y Nuclear', 64),
          s('Relatividad, Astrofísica y Cosmología', 96),
          s('Física, Tecnología y Ambiente', 64),
          s('Mecánica Avanzada y Física Teórica', 64),
          s('Problemáticas socioambientales', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Práctica docente IV (Taller 64 hs + Terreno 96 hs)', 160),
        ],
      },
    ],
  },
  {
    slug: 'quimica',
    planPdf: '/assets/planes/plan-quimica-res-3610-22.pdf',
    planPdfLabel: 'Plan oficial RESOC-2022-3610 (PDF)',
    index: '06',
    name: 'Química con Trayecto en Ciencias Naturales',
    title: 'Profesor/a de Química',
    area: 'Ciencias naturales',
    areaSlug: 'naturales',
    durationYears: 4,
    resolution: 'RESOC-2022-3610-GDEBA-DGCYE',
    totalHours: 2944,
    totalHoursNote: '672 + 736 + 768 + 768 hs por año, más 64 hs de Unidad Curricular Optativa (UCO). Tronco común en 1.er y 2.º año; orientación en Química desde 3.er año.',
    turns: ['Consultar en Secretaría'],
    free: true,
    description:
      'Formación docente en química y ciencias naturales, con tronco común los dos primeros años y orientación en Química desde tercer año.',
    image: '/assets/carreras/quimica.webp',
    imageCaption: 'Laboratorio de Química.',
    color: '#2e7d5b',
    planSource: 'Diseño curricular RESOC-2022-3610-GDEBA-DGCYE (DGCyE), estructura curricular por año.',
    plan: [
      {
        year: 1,
        hours: 672,
        subjects: [
          s('Pedagogía', 64),
          s('Educación y transformaciones sociales contemporáneas', 64),
          s('Educación Sexual Integral', 32),
          s('Cultura digital y educación', 32),
          s('Matemática y Ciencias Naturales I', 64),
          s('Introducción a la Física y elementos de astronomía', 96),
          s('Química y Actividad experimental I', 96),
          s('Introducción a los sistemas biológicos', 96),
          s('Práctica Docente I (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 2,
        hours: 736,
        subjects: [
          s('Didáctica y currículum', 64),
          s('Psicología del aprendizaje', 64),
          s('Análisis de las instituciones educativas', 32),
          s('Pensamiento político pedagógico latinoamericano', 64),
          s('Didáctica de las Ciencias Naturales', 64),
          s('Fundamentos y Modelos de Mecánica Clásica', 96),
          s('Química y la Actividad Experimental II', 96),
          s('Matemática y las Ciencias Naturales II', 64),
          s('Ciencias de la Tierra', 32),
          s('Actividades Experimentales de CyT Escolar I', 32),
          s('Práctica Docente II (Taller 64 hs + Terreno 64 hs)', 128),
        ],
      },
      {
        year: 3,
        hours: 768,
        subjects: [
          s('Política educativa argentina', 64),
          s('Problemas filosóficos de la educación', 64),
          s('Trayectorias educativas de jóvenes y adultos', 32),
          s('Química del Carbono', 128),
          s('Fisicoquímica I', 96),
          s('Química Inorgánica', 96),
          s('Didáctica de la Química I', 64),
          s('Actividades Experimentales de CyT Escolar II', 32),
          s('Química, Ambiente y Sociedad', 32),
          s('Práctica docente III (Taller 64 hs + Terreno 96 hs)', 160),
        ],
      },
      {
        year: 4,
        hours: 768,
        subjects: [
          s('Reflexión filosófico-política de la práctica docente', 64),
          s('Derechos, interculturalidad y ciudadanía', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Química Biológica y Biología Molecular', 96),
          s('Química Analítica', 64),
          s('Química e Industrias', 64),
          s('Fisicoquímica II', 64),
          s('Didáctica de la Química II', 64),
          s('Historia y Epistemología de la Química', 64),
          s('Problemáticas socio-ambientales', 32),
          s('Espacio de Opción Institucional (EOI)', 32),
          s('Práctica docente IV (Taller 64 hs + Terreno 96 hs)', 160),
        ],
      },
    ],
  },
  {
    slug: 'idioma-ingles',
    planPdf: '/assets/planes/plan-ingles-res-1860-17.pdf',
    planPdfLabel: 'Plan oficial Res. 1860/17 (PDF)',
    planPdf2: '/assets/planes/plan-ingles-res-1860-17-anexo-caja-curricular.pdf',
    planPdf2Label: 'Anexo: caja curricular por año (PDF)',
    index: '07',
    name: 'Idioma Inglés',
    title: 'Profesor/a de Inglés para Nivel Primario y Secundario',
    area: 'Lenguas',
    areaSlug: 'lenguas',
    durationYears: 4,
    resolution: 'Res. 1860/17',
    totalHours: 3200,
    totalHoursNote: '736 + 768 + 864 + 832 hs por año (suma de unidades curriculares del anexo de caja curricular). Ingreso directo y examen de suficiencia (CUFBA).',
    turns: ['Mañana', 'Tarde', 'Vespertino'],
    free: true,
    description:
      'Formación docente para la enseñanza del idioma inglés en nivel primario y secundario, con prácticas discursivas orales y escritas y campo de la práctica profesional.',
    image: '/assets/carreras/ingles-gen.webp',
    imageCaption: 'Mesa de estudio de idiomas.',
    color: '#6a4fa3',
    planSource: 'Diseño curricular Res. 1860/17 (DGCyE), anexo de caja curricular por año (IF-2017-05137706-GDEBA-CGCYEDGCYE).',
    plan: [
      {
        year: 1,
        hours: 736,
        subjects: [
          s('Pedagogía (Surgimiento del Pensamiento Pedagógico)', 64),
          s('Didáctica General (La enseñanza y la problemática curricular)', 64),
          s('Problemáticas Socio-Institucionales (Instituciones Educativas)', 64),
          s('Prácticas Discursivas de la Comunicación Oral I', 128),
          s('Prácticas Discursivas de la Comunicación Escrita I', 128),
          s('Introducción al Inglés con Fines Académicos', 64),
          s('Prácticas Discursivas del Ámbito Académico en Español', 64),
          s('Estudios Interculturales en Lengua Inglesa I', 64),
          s('Campo de la Formación en la Práctica Profesional I (CFPP 1)', 96),
        ],
      },
      {
        year: 2,
        hours: 768,
        subjects: [
          s('Historia y Política Argentina', 64),
          s('Perspectiva acerca de los Sujetos en Enseñar con Tecnologías (Cultura Digital)', 64),
          s('Problemáticas de la Sociología de la Educación', 64),
          s('Prácticas Discursivas de la Comunicación Oral II', 128),
          s('Prácticas Discursivas de la Comunicación Escrita II', 128),
          s('Fundamentos de la Enseñanza y el Aprendizaje del Inglés I', 64),
          s('Literatura en Lengua Inglesa y Niñez', 64),
          s('Estudios Interculturales en Lengua Inglesa II', 64),
          s('Campo de la Formación en la Práctica Profesional II (CFPP 2)', 128),
        ],
      },
      {
        year: 3,
        hours: 864,
        subjects: [
          s('Filosofía y Educación', 64),
          s('Educación para la Diversidad', 64),
          s('Evaluación de los Aprendizajes', 64),
          s('Unidad Curricular Optativa (Nivel 1 de Inglés / opciones del diseño)', 64),
          s('Prácticas Discursivas de la Comunicación Oral III', 128),
          s('Prácticas Discursivas de la Comunicación Escrita III', 128),
          s('Fundamentos de la Enseñanza y el Aprendizaje del Inglés II', 64),
          s('Literatura en Lengua Inglesa III', 64),
          s('Estudios Interculturales en Lengua Inglesa III', 64),
          s('Campo de la Formación en la Práctica Profesional III (CFPP 3)', 160),
        ],
      },
      {
        year: 4,
        hours: 832,
        subjects: [
          s('Análisis e Intervención en Situaciones de Convivencia Escolar', 64),
          s('Espacio de Definición Institucional (opciones del diseño)', 64),
          s('Tutorías y Orientación Escolar', 64),
          s('Prácticas Discursivas de la Comunicación Oral IV', 160),
          s('Prácticas Discursivas de la Comunicación Escrita IV', 160),
          s('Lengua Inglesa IV', 96),
          s('Fundamentos de la Enseñanza y el Aprendizaje del Inglés III', 64),
          s('Campo de la Formación en la Práctica Profesional IV (CFPP 4)', 160),
        ],
      },
    ],
  },
  {
    slug: 'analisis-de-sistemas',
    planPdf: '/assets/planes/plan-sistemas-res-6790-19.pdf',
    planPdfLabel: 'Plan oficial Res. 6790/19 (PDF)',
    index: '08',
    name: 'Análisis de Sistemas',
    title: 'Analista de Sistemas',
    area: 'Formación técnica',
    areaSlug: 'tecnica',
    durationYears: 3,
    resolution: 'Res. 6790/19',
    totalHours: 1856,
    totalHoursNote: '576 + 640 + 640 hs por año.',
    turns: ['Vespertino'],
    free: true,
    description:
      'Tecnicatura superior para analizar, diseñar, desarrollar e implementar sistemas de información, con prácticas profesionalizantes en los tres años.',
    image: '/assets/carreras/sistemas-gen.webp',
    imageCaption: 'Estación de trabajo de desarrollo de software.',
    color: '#0a2b4c',
    planSource: 'Diseño curricular Res. 6790/19, Anexo I (IF-2019-36021554-GDEBA-CPEYTDGCYE), estructura curricular por año.',
    plan: [
      {
        year: 1,
        hours: 576,
        subjects: [
          s('Inglés I', 64),
          s('Ciencia, Tecnología y Sociedad', 64),
          s('Análisis Matemático I', 64),
          s('Álgebra', 64),
          s('Algoritmos y Estructuras de Datos I', 128),
          s('Sistemas y Organizaciones', 64),
          s('Arquitectura de Computadores', 64),
          s('Prácticas Profesionalizantes I', 64),
        ],
      },
      {
        year: 2,
        hours: 640,
        subjects: [
          s('Inglés II', 64),
          s('Análisis Matemático II', 64),
          s('Estadística', 64),
          s('Ingeniería de Software I', 64),
          s('Algoritmos y Estructuras de Datos II', 128),
          s('Sistemas Operativos', 64),
          s('Base de Datos', 64),
          s('Prácticas Profesionalizantes II', 128),
        ],
      },
      {
        year: 3,
        hours: 640,
        subjects: [
          s('Inglés III', 64),
          s('Aspectos Legales de la Profesión', 64),
          s('Seminario de Actualización', 64),
          s('Redes y Comunicaciones', 64),
          s('Ingeniería de Software II', 64),
          s('Algoritmos y Estructuras de Datos III', 128),
          s('Prácticas Profesionalizantes III', 192),
        ],
      },
    ],
  },
  {
    slug: 'ciencia-de-datos-e-ia',
    planPdf: '/assets/planes/plan-ciencia-de-datos-e-ia-res-2730-22.pdf',
    planPdfLabel: 'Plan oficial Res. 2730/22 (PDF)',
    index: '09',
    name: 'Ciencia de Datos e Inteligencia Artificial',
    title: 'Técnico/a Superior en Ciencia de Datos e Inteligencia Artificial',
    area: 'Formación técnica',
    areaSlug: 'tecnica',
    durationYears: 3,
    // APERTURA 2027 en el instituto (verificado 10/12/2026: afiche y página
    // oficial, 3 años, vespertino, inscripción desde el 24/11/2026, charla
    // 16/12/2026 19:00). Diseño curricular provincial: RESOC-2022-2730-
    // GDEBA-DGCYE (20/10/2022), rectificado por RESOC-2025-6189-GDEBA-DGCYE
    // (20/11/2025, anexo IF-2025-41358439-GDEBA-DESFTDGCYE). Modalidad
    // presencial, 6 cuatrimestres, 1.408 horas reloj (448 + 480 + 480).
    // Horas por unidad: módulos semanales × 16 semanas del cuatrimestre.
    resolution: 'RESOC-2022-2730-GDEBA-DGCYE (rectif. RESOC-2025-6189)',
    totalHours: 1408,
    totalHoursNote:
      '448 + 480 + 480 horas reloj por año. Plan de 6 cuatrimestres, modalidad presencial, con prácticas profesionalizantes desde el primer año.',
    turns: ['Vespertino'],
    free: true,
    description:
      'Formación para transformar datos en decisiones estratégicas, crear herramientas de inteligencia artificial aplicadas y gestionar grandes volúmenes de información.',
    image: '/assets/carreras/ciencia-datos-gen.webp',
    imageCaption: 'Tablero de análisis de datos y red neuronal.',
    color: '#0e7490',
    planSource:
      'Diseño curricular RESOC-2022-2730-GDEBA-DGCYE, rectificado por RESOC-2025-6189-GDEBA-DGCYE (anexo IF-2025-41358439-GDEBA-DESFTDGCYE), estructura curricular por año.',
    newIn2027: true,
    officialUrl:
      'https://isfdyt24-bue.infd.edu.ar/sitio/tecnicatura-superior-en-ciencia-de-datos-e-inteligencia-artificial/',
    plan: [
      {
        year: 1,
        hours: 448,
        subjects: [
          s('Lógica Computacional', 64),
          s('Administración y Gestión de Bases de Datos', 64),
          s('Elementos de Análisis Matemático', 64),
          s('Estadística y Probabilidades para Gestión de Datos', 64),
          s('Inglés para Ciencia de Datos e IA 1', 32),
          s('Inglés para Ciencia de Datos e IA 2', 32),
          s('Técnicas de Programación', 64),
          s('Práctica Profesionalizante: Aproximación al Campo Laboral', 64),
        ],
      },
      {
        year: 2,
        hours: 480,
        subjects: [
          s('Desarrollo de Sistemas de Inteligencia Artificial', 80),
          s('Modelizado de Minería de Datos', 80),
          s('Técnicas de Procesamiento del Habla', 64),
          s('Procesamiento de Aprendizaje Automático', 64),
          s('Ciencia de Datos', 96),
          s('Práctica Profesionalizante: Análisis y Exploración de Datos', 96),
        ],
      },
      {
        year: 3,
        hours: 480,
        subjects: [
          s('Gestión de Proyectos', 32),
          s('Taller de Comunicación', 32),
          s('Seminario de Actualización', 112),
          s('Técnicas de Procesamiento Digital de Imágenes', 112),
          s('Práctica Profesionalizante: Modelizado de Sistemas de IA', 64),
          s('Práctica Profesionalizante: Proyecto Integrador', 64),
          s('Tecnología y Ambiente', 32),
          s('Trabajo, Tecnología y Sociedad', 32),
        ],
      },
    ],
  },
];

export const careerBySlug = (slug: string) => careers.find((c) => c.slug === slug);
