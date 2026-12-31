// ============================================================
// CONFIGURACIÓN DEL INSTITUTO — único archivo a tocar para
// levantar la plantilla en otro instituto (ver
// docs/08-nuevo-instituto.md). Identidad, logo, colores,
// dirección, contacto, redes y datos SEO salen de acá;
// ninguna página hardcodea identidad.
// Instancia actual: ISFDyT N.º 24 «Dr. Bernardo Houssay»,
// datos verificados contra el sitio oficial (26/11/2026).
// ============================================================

export const instituteConfig = {
  /** URL pública de esta instancia (canonical, sitemap, JSON-LD). */
  siteUrl: 'https://isfdyt24.vercel.app',
  name: 'Instituto Superior de Formación Docente y Técnica N.º 24',
  shortName: 'ISFDyT N.º 24',
  /** Nombre corto sin «N.º» para títulos buscables. */
  searchName: 'ISFDyT 24',
  honorific: 'Dr. Bernardo Houssay',
  /** Bajada de la franja superior (debajo del nombre corto). */
  tagline: 'Instituto Superior de Formación Docente y Técnica',
  locality: 'Bernal',
  district: 'Quilmes',
  province: 'Buenos Aires',
  location: 'Bernal · Quilmes · Buenos Aires',
  address: 'Pasaje Crámer 471 e/Saenz Peña y Espora, Bernal, Quilmes, CP 1876',
  addressShort: 'Crámer 471, Bernal, Quilmes',
  /** Bloque derecho de la franja superior (dos líneas). */
  brandPlace: ['Pasaje Crámer 471', 'Bernal · Partido de Quilmes'],
  streetAddress: 'Pasaje Crámer 471 e/Saenz Peña y Espora',
  postalCode: '1876',
  geo: { latitude: -34.708381, longitude: -58.280152 },
  founded: 1968,
  logo: '/assets/brand/logo-oficial.png',
  logoAlt: 'Logo oficial del ISFDyT N.º 24',
  favicon: '/assets/brand/favicon-99.png',
  ogImage: '/assets/hero/og-isfdyt24.jpg',
  ogImageAlt: 'Portón de entrada del ISFDyT N.º 24 en Bernal',
  phoneGeneral: '4388-0864',
  phoneGeneralIntl: '+54 11 4388-0864',
  phoneGeneralHref: 'tel:+541143880864',
  phoneSecretaria: '11-4696-8765',
  phoneSecretariaIntl: '+54 11 4696-8765',
  phoneSecretariaHref: 'tel:+541146968765',
  email: 'isfdyt24quilmes@abc.gob.ar',
  emailBiblioteca: 'biblioteca24bernal@gmail.com',
  hours: 'Lunes a viernes: 8–12, 13–17 y 18–22',
  officialSite: 'https://isfdyt24-bue.infd.edu.ar/sitio/',
  officialContact: 'https://isfdyt24-bue.infd.edu.ar/sitio/contacto/',
  institutionalData: 'https://isfdyt24-bue.infd.edu.ar/sitio/datos-institucionales/',
  plansOfficial: 'https://isfdyt24-bue.infd.edu.ar/sitio/profesorados-y-planes-de-estudio/',
  inscriptionOfficial: 'https://isfdyt24-bue.infd.edu.ar/sitio/inscripcion-a-ingresantes-a-carreras/',
  instagram: 'https://www.instagram.com/bernardoahoussay/',
  instagramHandle: '@bernardoahoussay',
  facebookGroup: 'https://www.facebook.com/groups/806336312774736',
  youtube: 'https://www.youtube.com/@ElCANALDEL24EDUCA',
  youtubeName: 'El CANAL DEL 24 EDUCA',
  libraryCatalog: 'https://www.isfdyt24.bibliotecarios.ar/',
  libraryInstagram: 'https://www.instagram.com/bibliotecaisfdyt24/',
  alternateNames: ['ISFDyT 24 Bernal', 'Instituto 24 de Bernal'],
  areaServed: ['Bernal', 'Quilmes', 'Buenos Aires'],
  footerClaim: 'Educación pública siempre',
  footerTagline: 'Formación pública en Bernal desde 1968.',
  /**
   * Colores de marca por modo visual. Solo se pisan los tokens de
   * acento; superficies y texto quedan en tokens.css (contraste AA
   * medido). Para otro instituto: cambiar estos valores y volver a
   * medir contraste (tests/contrast-modos.cjs).
   */
  theme: {
    dia: {
      '--accent-bg': '#06294d',
      '--accent-bg-hover': '#0a3a68',
      '--accent-bg-active': '#041d38',
      '--heading': '#06294d',
      '--gold': '#b07d2b',
      '--gold-ink': '#774c0c',
    },
    tarde: {
      '--accent-bg': '#96430f',
      '--accent-bg-hover': '#7f370c',
      '--accent-bg-active': '#662b08',
      '--heading': '#27355c',
      '--gold': '#b96f24',
      '--gold-ink': '#7c430c',
    },
    noche: {
      '--accent-bg': '#c08a35',
      '--accent-bg-hover': '#d19c48',
      '--accent-bg-active': '#a9782a',
      '--gold': '#dfb15c',
      '--gold-ink': '#eec987',
    },
  } as Record<string, Record<string, string>>,
} as const;

/** CSS de marca generado desde la config (va en el <head>). */
export const themeCss = Object.entries(instituteConfig.theme)
  .map(([mode, vars]) => {
    // Especificidad reforzada: el CSS bundleado va después en el <head>
    // y tokens.css pisaría la config con igual especificidad.
    const selector = mode === 'dia' ? 'html:root' : `html[data-mode='${mode}']:root`;
    const decls = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
    return `${selector}{${decls}}`;
  })
  .join('');
