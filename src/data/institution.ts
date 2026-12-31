import { instituteConfig } from '../config/institute';

// Datos institucionales verificados. Los teléfonos y correos se publican
// diferenciados por área, como aparecen en el sitio oficial: no se fusionan
// en un único canal. No se publica ningún CBU.
// Autoridades: nombres publicados en la página oficial de Autoridades del
// instituto (isfdyt24-bue.infd.edu.ar/sitio/autoridades/), consultada el
// 26/11/2026. La lista coincide con la firma del director en el AIC 2024
// (Lic. Walter Muscolo, Director). La página oficial no publica Jefe de
// Área de Matemática: no se inventa.
export const institution = {
  name: instituteConfig.name,
  shortName: instituteConfig.shortName,
  honorific: instituteConfig.honorific,
  location: instituteConfig.location,
  address: instituteConfig.address,
  addressShort: instituteConfig.addressShort,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${instituteConfig.geo.latitude}%2C${instituteConfig.geo.longitude}`,
  mapOsmUrl: `https://www.openstreetmap.org/?mlat=${instituteConfig.geo.latitude}&mlon=${instituteConfig.geo.longitude}#map=18/${instituteConfig.geo.latitude}/${instituteConfig.geo.longitude}`,
  founded: instituteConfig.founded,
  phoneGeneral: instituteConfig.phoneGeneral,
  phoneSecretaria: instituteConfig.phoneSecretaria,
  email: instituteConfig.email,
  emailBiblioteca: instituteConfig.emailBiblioteca,
  hours: instituteConfig.hours,
  officialSite: instituteConfig.officialSite,
  officialContact: instituteConfig.officialContact,
  institutionalData: instituteConfig.institutionalData,
  plansOfficial: instituteConfig.plansOfficial,
  inscriptionOfficial: instituteConfig.inscriptionOfficial,
  instagram: instituteConfig.instagram,
  instagramHandle: instituteConfig.instagramHandle,
  facebookGroup: instituteConfig.facebookGroup,
  youtube: instituteConfig.youtube,
  youtubeName: instituteConfig.youtubeName,
  libraryCatalog: instituteConfig.libraryCatalog,
  libraryInstagram: instituteConfig.libraryInstagram,
} as const;

// Cómo llegar — datos publicados por el instituto.
export const howToGetThere = {
  train: 'Línea Roca, ramal Quilmes: estación Bernal, a una cuadra del instituto.',
  bus: ['22', '98 (1 y 5)', '266', '159 (1)', '85 (A)', '324'],
  car: 'Autopista Buenos Aires–La Plata, peaje Bernal km 17, por Tomás Espora.',
} as const;

// Autoridades vigentes — nombres publicados en la página oficial de
// Autoridades (consultada 26/11/2026). Fuente citada en /instituto/.
// La página oficial NO asigna carrera a cada regente: no se inventa. La
// función de las regencias se explica una sola vez en la sección, no
// repetida en cada tarjeta.
export const authorities = [
  { role: 'Director', name: 'Prof. Walter Muscolo', area: 'Conducción institucional', desc: 'Conducción general del instituto: gobierno institucional, representación ante la DGCyE y coordinación de la vida académica.' },
  { role: 'Secretaria', name: 'Claudia Orsi', area: 'Gestión administrativa y académica', desc: 'Gestión de inscripciones, constancias, analíticos y documentación académica. Es el primer contacto para trámites.' },
  { role: 'Prosecretaria', name: 'Nerina Romero', area: 'Gestión administrativa y académica', desc: 'Apoya a Secretaría en la gestión diaria de trámites, legajos y comunicaciones con estudiantes y docentes.' },
  { role: 'Regente', name: 'Prof. Sandra Luna', area: 'Regencias por carrera', desc: '' },
  { role: 'Regente', name: 'Prof. Pablo Benitez', area: 'Regencias por carrera', desc: '' },
  { role: 'Regente', name: 'Prof. Andrea Lucarelli', area: 'Regencias por carrera', desc: '' },
  { role: 'Regente', name: 'Prof. Susana Espinosa', area: 'Regencias por carrera', desc: '' },
  { role: 'Regente', name: 'Prof. Mirian Aguerrido', area: 'Regencias por carrera', desc: '' },
  { role: 'Regente (en licencia)', name: 'Prof. Ana Lagarde', area: 'Regencias por carrera', desc: 'Regencia en licencia al momento de la publicación oficial.' },
  { role: 'Regente (en licencia)', name: 'Prof. Javier Drago', area: 'Regencias por carrera', desc: 'Regencia en licencia al momento de la publicación oficial.' },
  { role: 'Jefa de Área — Profesorado de Inglés', name: 'Prof. María Eugenia Giussani', area: 'Jefaturas de área', desc: 'Coordina el Profesorado de Inglés: plan de estudios y prácticas docentes.' },
  { role: 'Jefa de Área — Tecnicatura en Análisis de Sistemas', name: 'Prof. Cecilia Mauri', area: 'Jefaturas de área', desc: 'Coordina la tecnicatura: plan de estudios, prácticas profesionalizantes y vínculo con el campo laboral.' },
  { role: 'Jefa de Área — Cs. Naturales y Ed. Inicial', name: 'Prof. Carina Mendelevich', area: 'Jefaturas de área', desc: 'Coordina los profesorados de Ciencias Naturales y de Educación Inicial.' },
  { role: 'Jefa de Área — Educación Primaria', name: 'Prof. Magali Abrate', area: 'Jefaturas de área', desc: 'Coordina el Profesorado de Educación Primaria: plan de estudios y prácticas docentes.' },
] as const;

export const authoritiesSource = {
  label: 'Página oficial de Autoridades del ISFDyT N.º 24',
  url: 'https://isfdyt24-bue.infd.edu.ar/sitio/autoridades/',
  checked: '26/11/2026',
} as const;

// Mapa embebido (OpenStreetMap). Coordenadas del instituto verificadas:
// el predio está mapeado en OSM como «Instituto Superior de Formación
// Docente y Técnica 24 Dr. Bernardo Houssay», casa 471, en
// -34.708381, -58.280152 (geocodificación inversa OSM, 26/11/2026), a una
// cuadra de la estación Bernal (-34.7094, -58.2813). El pin anterior
// (-34.7088, -58.2825) caía ~200 m al oeste, del otro lado de las vías.
const { latitude: lat, longitude: lon } = instituteConfig.geo;
export const mapEmbed =
  `https://www.openstreetmap.org/export/embed.html?bbox=${(lon - 0.005).toFixed(6)}%2C${(lat - 0.005).toFixed(6)}%2C${(lon + 0.005).toFixed(6)}%2C${(lat + 0.005).toFixed(6)}&layer=mapnik&marker=${lat}%2C${lon}` as const;
