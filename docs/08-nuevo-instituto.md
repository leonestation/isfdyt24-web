# Levantar la plantilla en un instituto nuevo

La web es una plantilla parametrizada: identidad, logo, colores,
dirección, contacto, redes y carreras salen de configuración y datos,
sin tocar código de páginas. El panel de administración (`/admin/`)
publica novedades, fechas y avisos sin tocar código.

## Paso a paso

1. **Repo**: crear el repositorio del instituto desde este (fork o copia)
   y conectarlo a un proyecto nuevo en Vercel. Push a `main` despliega.
2. **Identidad**: editar `src/config/institute.ts` completo — nombre,
   nombre corto, localidad/partido, dirección, geo (lat/lon del predio),
   teléfonos, correos, redes, sitio oficial, año de fundación y
   `siteUrl` (la URL pública de la instancia; si cambia el dominio,
   también `PUBLIC_SITE_URL` en Vercel para el build).
3. **Logo y fotos**: reemplazar `public/assets/brand/logo-oficial.png`
   y `favicon-99.png` por los del instituto; fotos reales del hero en
   `public/assets/hero/` e imagen social `ogImage` de la config.
   Nunca inventar el edificio ni redibujar el logo.
4. **Colores**: ajustar `theme` en la config (acento y dorado por modo
   mañana/tarde/noche) y verificar contraste AA:
   `node tests/contrast-modos.cjs` debe dar 0 FAIL.
5. **Carreras**: cargar la oferta en `src/data/careers.ts` (única
   fuente: índice, fichas, comparador, buscador, sitemap y JSON-LD se
   generan solos) y los PDFs oficiales en `public/assets/planes/`.
   Solo planes y datos verificados en fuente oficial.
6. **Contenido semilla**: novedades, fechas y aviso inicial en
   `src/data/seed-content.json`. Autoridades e historia en
   `src/data/institution.ts` / páginas institucionales según el caso.
7. **Panel**: crear un Blob privado y conectarlo al proyecto
   (`vercel blob create-store <nombre> --access private`), y cargar en
   Vercel las variables `PANEL_SESSION_SECRET` (aleatorio largo) y
   `PANEL_SETUP_TOKEN` (código de instalación de un solo uso).
   El primer ingreso a `/admin/` pide ese código y crea el primer
   administrador con la contraseña que elija el instituto.
8. **Verificación**: `npm run check`, `npm run build`, suite
   (`npm test` con preview en 4321), `node tests/comercial.cjs`,
   `node tests/flash-csp.cjs`, `node tests/contrast-modos.cjs`.
   Recién ahí, deploy y verificación en producción.
9. **Buscadores**: verificar la propiedad en Google Search Console y
   enviar `sitemap.xml` (token en `PUBLIC_GOOGLE_SITE_VERIFICATION`).

## Qué incluye cada instancia

- Web institucional completa: carreras con planes oficiales y PDF,
  buscador, comparador, calendario, ingresantes, biblioteca, contacto
  con mapa y formulario real.
- Modos visuales mañana/tarde/noche automáticos por hora, sin flash,
  contraste AA y scroll fluido.
- Panel `/admin/`: novedades, fechas, aviso superior, consultas del
  formulario y estadísticas sin cookies (visitas, carreras vistas,
  PDFs descargados, clics de inscripción/contacto), con usuarios
  individuales (administrador/editor).
- SEO técnico: títulos buscables, datos estructurados, sitemap,
  Open Graph.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `BLOB_READ_WRITE_TOKEN` | Persistencia (la crea Vercel al conectar el Blob) |
| `PANEL_SESSION_SECRET` | Firma de sesiones del panel |
| `PANEL_SETUP_TOKEN` | Alta del primer administrador (un solo uso) |
| `PUBLIC_SITE_URL` | URL pública si difiere de la config |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console |
| `RESEND_API_KEY` + `CONTACT_NOTIFY_TO` | Aviso por mail de consultas (opcional) |
