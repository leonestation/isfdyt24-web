// SEO técnico: datos estructurados schema.org construidos solo desde los
// datos verificados (institution.ts, careers.ts, admission.ts, news.ts).
// Sin autorreferencias: esto es metadato para buscadores, no texto visible.
import { institution } from './institution';
import { instituteConfig } from '../config/institute';
import type { Career } from './careers';

export const SITE_URL = instituteConfig.siteUrl;
export const ORG_ID = `${SITE_URL}/#institucion`;
export const WEBSITE_ID = `${SITE_URL}/#sitio`;

// Nombre buscable de cada carrera: como la busca la gente
// («profesorado de matemática Bernal», «tecnicatura en sistemas Bernal»).
export const careerSeoName: Record<string, string> = {
  'educacion-inicial': 'Profesorado de Educación Inicial',
  'educacion-primaria': 'Profesorado de Educación Primaria',
  matematica: 'Profesorado de Matemática',
  biologia: 'Profesorado de Biología',
  fisica: 'Profesorado de Física',
  quimica: 'Profesorado de Química',
  'idioma-ingles': 'Profesorado de Inglés',
  'analisis-de-sistemas': 'Tecnicatura en Análisis de Sistemas',
  'ciencia-de-datos-e-ia': 'Tecnicatura en Ciencia de Datos e IA',
};

export const organizationSchema = (imageUrl: string) => ({
  '@type': ['CollegeOrUniversity', 'EducationalOrganization'],
  '@id': ORG_ID,
  name: `${institution.name} «${institution.honorific}»`,
  alternateName: [institution.shortName, ...instituteConfig.alternateNames],
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}${instituteConfig.logo}`,
  image: imageUrl,
  foundingDate: String(institution.founded),
  email: institution.email,
  telephone: instituteConfig.phoneSecretariaIntl,
  address: {
    '@type': 'PostalAddress',
    streetAddress: instituteConfig.streetAddress,
    addressLocality: instituteConfig.locality,
    addressRegion: instituteConfig.province,
    postalCode: instituteConfig.postalCode,
    addressCountry: 'AR',
  },
  geo: { '@type': 'GeoCoordinates', latitude: instituteConfig.geo.latitude, longitude: instituteConfig.geo.longitude },
  hasMap: institution.mapsUrl,
  areaServed: [...instituteConfig.areaServed],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '22:00',
    },
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'Secretaría',
      telephone: instituteConfig.phoneSecretariaIntl,
      email: institution.email,
      areaServed: 'AR',
      availableLanguage: 'es',
    },
    {
      '@type': 'ContactPoint',
      contactType: 'General',
      telephone: '+54 11 4388-0864',
      areaServed: 'AR',
      availableLanguage: 'es',
    },
  ],
  sameAs: [institution.officialSite, institution.instagram, institution.facebookGroup, institution.youtube],
});

export const websiteSchema = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: `${instituteConfig.shortName} — ${instituteConfig.locality}`,
  alternateName: institution.name,
  inLanguage: 'es-AR',
  publisher: { '@id': ORG_ID },
});

const SEGMENT_LABELS: Record<string, string> = {
  carreras: 'Carreras',
  novedades: 'Novedades',
  instituto: 'El instituto',
  ingresantes: 'Ingresantes',
  estudiantes: 'Estudiantes',
  biblioteca: 'Biblioteca',
  calendario: 'Calendario académico',
  contacto: 'Contacto',
};

/** BreadcrumbList derivado de la ruta; la última etiqueta puede venir de la
    página (nombre de carrera o título de novedad). La home no lleva. */
export const breadcrumbSchema = (pathname: string, lastLabel?: string) => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return undefined;
  const items = [{ name: 'Inicio', item: `${SITE_URL}/` }];
  segments.forEach((segment, i) => {
    const isLast = i === segments.length - 1;
    items.push({
      name: isLast && lastLabel ? lastLabel : (SEGMENT_LABELS[segment] ?? segment),
      item: `${SITE_URL}/${segments.slice(0, i + 1).join('/')}/`,
    });
  });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
};

export const courseSchema = (career: Career) => ({
  '@type': 'Course',
  '@id': `${SITE_URL}/carreras/${career.slug}/#curso`,
  name: careerSeoName[career.slug] ?? career.name,
  alternateName: career.name,
  description: career.description,
  url: `${SITE_URL}/carreras/${career.slug}/`,
  inLanguage: 'es-AR',
  isAccessibleForFree: true,
  educationalCredentialAwarded: career.title,
  timeRequired: `P${career.durationYears}Y`,
  provider: { '@id': ORG_ID },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'ARS',
    category: 'Educación pública gratuita',
    availability: 'https://schema.org/InStock',
  },
  hasCourseInstance: {
    '@type': 'CourseInstance',
    courseMode: 'onsite',
    location: { '@id': ORG_ID },
    ...(career.totalHours ? { courseWorkload: `PT${career.totalHours}H` } : {}),
  },
});

export const courseListSchema = (careers: Career[]) => ({
  '@type': 'ItemList',
  name: `Carreras gratuitas del ${instituteConfig.shortName} en ${instituteConfig.locality}`,
  numberOfItems: careers.length,
  itemListElement: careers.map((career, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    url: `${SITE_URL}/carreras/${career.slug}/`,
    name: careerSeoName[career.slug] ?? career.name,
  })),
});

export const faqSchema = (faq: readonly { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
});
