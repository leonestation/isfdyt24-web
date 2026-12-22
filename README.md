# ISFDyT N.º 24 — Sitio institucional

Sitio web institucional del **Instituto Superior de Formación Docente y Técnica
N.º 24 «Dr. Bernardo Houssay»** (Bernal, Quilmes, Buenos Aires): oferta
académica, inscripción, calendario, biblioteca, novedades y contacto, con
datos y documentos oficiales del instituto.

**En vivo:** <https://isfdyt24.vercel.app>

## Qué incluye

- **9 carreras como datos** (`src/data/careers.ts`): Educación Inicial,
  Educación Primaria, Matemática, Biología, Física, Química, Idioma Inglés,
  Análisis de Sistemas y Ciencia de Datos e Inteligencia Artificial
  (apertura 2027). El índice, las fichas, el buscador, el comparador, los
  conteos y el sitemap se generan desde esa única fuente: agregar o quitar
  una carrera es editar un dato, no crear páginas sueltas.
- **Ficha por carrera** con título, duración, horas, resolución, turnos,
  plan de estudios por año (pestañas accesibles) y **PDF oficial del plan**
  descargable (`public/assets/planes/`).
- **Buscador en vivo y filtros por área**, combinables, en la home y en
  `/carreras/`.
- **Comparador** de hasta 3 carreras lado a lado (duración, horas,
  resolución, turnos), persistido en `localStorage`.
- **Ingresantes**: inscripción en 3 pasos, checklist con progreso guardado
  en el navegador y planilla de inscripción descargable.
- **Calendario académico** interactivo con hitos, buscador y tabla.
- **Instituto, estudiantes, biblioteca, novedades y contacto** (mapa,
  teléfonos y correos oficiales diferenciados por área).
- Interactividad sin backend: todo corre en el navegador con JavaScript
  progresivo; sin JS el contenido sigue siendo legible.
- Accesibilidad: contraste AA medido, navegación por teclado en pestañas y
  menús, `prefers-reduced-motion` respetado.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | [Astro 5](https://astro.build) — salida 100 % estática (`output: 'static'`) |
| Lenguaje | TypeScript estricto (`astro/tsconfigs/strict`) |
| Estilos | CSS propio por capas (tokens, crítico inline anti-FOUC, base, componentes), sin `@import` |
| Interacción | JavaScript vanilla progresivo (`src/scripts/site.js`), sin framework de UI |
| Tipografías | Libre Baskerville + Libre Franklin, autoalojadas en `public/fonts/` (woff2) |
| Tests | Playwright (Chromium, desktop + móvil) |
| Hosting | Vercel (sitio estático + cabeceras de caché en `vercel.json`) |

## Requisitos

- Node.js 20.19+ o 22.12+
- npm 10+

## Correr en local

```bash
npm ci          # o npm install
npm run dev     # desarrollo en http://localhost:4321
```

Verificación y build de producción:

```bash
npm run check   # astro check — TypeScript + Astro
npm run build   # genera dist/ (sitio estático)
npm run preview # sirve dist/ en http://localhost:4321
```

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Astro |
| `npm run build` | Build estático de producción en `dist/` |
| `npm run preview` | Sirve el build de `dist/` localmente |
| `npm run check` | `astro check` (tipos y diagnósticos Astro) |
| `npm test` | Suite Playwright vigente (`tests/verify-v200.cjs`) contra el preview local |

## Estructura

```text
src/
  data/        Única fuente de verdad por dato:
               careers.ts (9 carreras), institution.ts, admission.ts,
               calendar.ts, navigation.ts, news.ts, quotes.ts
  pages/       Rutas Astro: index, carreras/ (índice + [slug]),
               ingresantes, instituto, estudiantes, biblioteca,
               calendario, novedades/ (índice + [slug]), contacto, 404,
               sitemap.xml.ts (generado desde los datos)
  layouts/     SiteLayout.astro — único layout (shell, metadatos, CSS crítico)
  components/  PageHero.astro, CompareBar.astro
  styles/      fonts.css, tokens.css, critical.css, base.css, site.css
  scripts/     site.js — única interacción, bundleada por Astro con hash
public/
  assets/      brand/ (logo oficial), carreras/, hero/ (fotos y video reales),
               planes/ (PDFs oficiales de planes y planilla de inscripción)
  fonts/       Tipografías woff2 autoalojadas
  robots.txt
docs/          Documentos de diseño y arquitectura (00–05)
tests/         Suites de verificación Playwright por versión
.github/       CI: check + build + suite Playwright en cada push/PR
astro.config.mjs   site, salida estática, trailingSlash
vercel.json        Caché immutable (1 año) para assets y fuentes
```

### Agregar o modificar una carrera

Editar `src/data/careers.ts` (y, si corresponde, sumar el PDF oficial del
plan a `public/assets/planes/` y la imagen a `public/assets/carreras/`).
Índice, ficha, buscador, comparador, conteos y sitemap se regeneran solos.
Verificar en local con `npm run check`, `npm run build` y la suite
Playwright antes de desplegar.

## Variables de entorno

| Variable | Uso |
|---|---|
| `PUBLIC_SITE_URL` | URL pública prevista del sitio (documentada en `.env.example`) |

El build actual **no requiere ninguna variable**: la URL canónica está
declarada en `astro.config.mjs` (`site`). Los archivos `.env*` reales están
fuera del repositorio (`.gitignore`); solo se versiona `.env.example`.

## Tests

La suite vigente es `tests/verify-v200.cjs` (Playwright, clics y toques
reales en desktop 1440×900 y móvil 390×844: rutas, fichas, PDFs, videos,
buscador, comparador, calendario, contraste AA, overflow, errores de
consola). Corre contra el preview local, sin secretos:

```bash
npm run build
npm run preview &   # en otra terminal
npm test            # o: node tests/verify-v200.cjs [BASE_URL]
```

Las suites `tests/verify-v*.cjs` anteriores quedan como regresión histórica
de cada versión. CI (`.github/workflows/ci.yml`) corre `npm ci`,
`npm run check`, `npm run build` y la suite vigente en cada push y pull
request a `main`.

## Despliegue

**Actual:** proyecto `isfdyt24` en Vercel, publicado en
<https://isfdyt24.vercel.app>. El despliegue se hace con la CLI de Vercel
sobre el build verificado en local:

```bash
vercel pull --yes
vercel build --prod
vercel deploy --prebuilt --prod --yes
```

**Futuro (GitHub → Vercel):** conectar este repositorio al proyecto Vercel
existente (Settings → Git → Connect Git Repository) para que cada push a
`main` despliegue producción y cada pull request genere una URL de
previsualización. Framework preset: Astro; build command: `npm run build`;
output directory: `dist`. No requiere variables de entorno.

## Datos y fuentes

- Carreras, planes, resoluciones, horas y turnos: documentos oficiales del
  instituto; los PDFs de `public/assets/planes/` son los planes oficiales.
- Ciencia de Datos e Inteligencia Artificial (apertura 2027): el diseño
  curricular oficial aún no está publicado, por lo que su ficha no declara
  plan, horas ni resolución.
- Logo oficial sin redibujar ni recortar (`public/assets/brand/`).
- Fotos reales del instituto en el hero; imágenes de carrera ilustrativas,
  etiquetadas como tales en cada ficha.
- Teléfonos y correos diferenciados por área, como figuran en el sitio
  oficial del instituto.

## Estado

- **Versión 2.0.0** (13/12/2026): rediseño editorial institucional en
  producción — fondo blanco/crema, titulares serif azul marino, dorado
  accesible, fotos y video reales del instituto, 9 carreras, buscador,
  comparador y fichas con PDFs oficiales.
- Pendiente: plan oficial de Ciencia de Datos e IA cuando el instituto lo
  publique; dominio institucional definitivo (hoy `isfdyt24.vercel.app`).

## Licencia

Sin licencia de reutilización declarada. Los planes de estudio y documentos
de `public/assets/planes/` son documentos oficiales del instituto y los
activos de marca pertenecen a la institución.
