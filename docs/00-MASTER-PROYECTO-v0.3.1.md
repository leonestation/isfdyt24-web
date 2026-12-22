# ISFDyT N.º 24 — Documento maestro de diseño, sistema y arquitectura

**Versión:** 0.3.1 · noviembre de 2026  
**Producto:** rediseño integral del sitio institucional  
**Institución:** Instituto Superior de Formación Docente y Técnica N.º 24 «Dr. Bernardo Houssay» — Bernal, Quilmes, Buenos Aires.

## 1. Visión del producto

No construir una landing institucional genérica ni una página con animaciones decorativas. Construir un sistema de comunicación institucional multipágina: portada editorial de alto impacto, información útil, navegación consistente, contenido actualizable y componentes con comportamiento real.

**Concepto rector:** «Conocimiento en movimiento». La experiencia reúne legado institucional, comunidad y proyección. La referencia de energía, ritmo y narrativa es el sitio de Lando Norris, sin copiar sus recursos deportivos, marca, paleta ni assets.

## 2. Identidad institucional — reglas inviolables

### 2.1 Fuente del escudo y logotipo

La fuente primaria localizada es la portada del Acuerdo Institucional de Convivencia 2024, publicado en el sitio oficial:

https://isfdyt24-bue.infd.edu.ar/sitio/wp-content/uploads/2025/03/AIC-INSTITUCIONAL.pdf

Allí aparece el sello circular azul y blanco con anillo exterior, texto «Instituto Superior de Formación Docente y Técnica», «ISFDyT», el número 24, «Bernardo Houssay» y «Bernal • BA», junto al bloque denominativo institucional. También hay otra aparición en documentación oficial de 2021.

**Regla:** no reconstruir, redibujar, recolorear, deformar, recortar ni sustituir el escudo por texto o una fuente aproximada. El archivo original limpio debe incorporarse como SVG/PNG autorizado. Hasta disponer de un archivo extraíble con calidad suficiente, el proyecto usa una identificación tipográfica neutra de desarrollo, explícitamente no oficial.

### 2.2 Tipografía

La familia exacta del logotipo no está identificada documentalmente. No se atribuye a Georgia, Times, Trajan, Cinzel, Montserrat, Arial ni otra familia sin evidencia. La familia del logotipo tampoco debe confundirse con la tipografía del texto del PDF o el CSS del portal actual.

Sistema digital provisional:
- Display editorial: DM Serif Display.
- UI y lectura: Manrope.
- Marca: archivo original institucional, no sustituible.

Ambas familias web son decisiones del rediseño, no tipografías oficiales certificadas.

### 2.3 Paleta

Los azules y blanco están confirmados cualitativamente. No hay valores Pantone/CMYK/RGB oficiales publicados en la fuente consultada. Tokens provisionales del prototipo:

| Token | Valor | Uso |
|---|---|---|
| brand-950 | `#071B31` | Fondo profundo |
| brand-900 | `#0A2B4C` | Azul base |
| brand-800 | `#104B7A` | Paneles |
| brand-700 | `#1769A8` | Acciones |
| brand-500 | `#4B9AD2` | Acentos |
| brand-200 | `#C6DDF1` | Fondos suaves |
| brand-100 | `#EAF3FA` | Superficies |
| paper | `#F7F8F7` | Fondo editorial |
| ink | `#101A24` | Texto |

No presentarlos como colores oficiales certificados hasta medir el archivo maestro.

## 3. Dirección de arte

- Tipografía expresiva de gran escala y ritmo editorial.
- Fotografía documental auténtica como protagonista, cuando exista material autorizado.
- Retícula asimétrica controlada; 12 columnas desktop, 8 tablet, 4 mobile.
- Secciones que alternen escala, contraste y ritmo; no repetir tarjetas uniformes.
- Capas, máscaras y profundidad con parallax limitado.
- Espacio negativo deliberado y lectura cómoda.
- Azul institucional visible sin saturar todas las superficies.

Evitar plantillas universitarias genéricas, fotografías stock presentadas como comunidad del instituto, gradientes aleatorios, glassmorphism dominante, scroll hijacking, carruseles automáticos y 3D sin propósito. No publicar fotos de prensa de terceros ni imágenes generadas como si fueran fotos reales del establecimiento.

## 4. Experiencia de portada

1. Barra de información institucional.
2. Header con marca y navegación.
3. Hero «Formar. Pensar. Transformar.» con CTA a carreras/ingresantes.
4. Accesos inmediatos.
5. Oferta académica.
6. Instituto y comunidad.
7. Vida académica y proyectos.
8. Historia documentada.
9. Biblioteca.
10. Novedades reales.
11. CTA de ingresantes.
12. Footer con canales verificados.

El hero actual usa una composición tipográfica y gráfica abstracta, no una foto falsa del edificio. Las fotografías se integrarán con permisos y créditos.

## 5. Arquitectura de información

- `/` Inicio
- `/instituto/` Identidad, historia, autoridades y ubicación
- `/carreras/` Oferta académica
- `/carreras/[slug]/` Ficha de carrera
- `/ingresantes/` Inscripción, requisitos y preguntas frecuentes
- `/estudiantes/` Accesos y trámites
- `/biblioteca/` Servicios y catálogo
- `/novedades/` Publicaciones institucionales
- `/contacto/` Canales, horarios, mapa y redes

## 6. Datos institucionales

Nombre: Instituto Superior de Formación Docente y Técnica N.º 24 «Dr. Bernardo Houssay». Dirección publicada: Crámer 471, entre Sáenz Peña y Espora, Bernal, Quilmes, Buenos Aires.

La página oficial de planes enumera siete profesorados: Educación Inicial, Educación Primaria, Matemática, Biología con Trayecto en Ciencias Naturales, Física con Trayecto en Ciencias Naturales, Química con Trayecto en Ciencias Naturales e Idioma Inglés. Análisis de Sistemas no se publica como ingreso 2027 hasta confirmación oficial.

Existen discrepancias en teléfonos y correos entre distintas páginas oficiales. El sitio nuevo deriva a la página de contacto oficial y no inventa un canal único. Fechas, turnos, cuota y requisitos de ingreso se deben cargar desde el aviso oficial vigente, centralizados en un módulo de datos.

## 7. Arquitectura técnica

```text
Navegador
  └── Cloudflare Pages (hosting estático previsto)
       └── Astro (generación estática)
            ├── Layout global / SEO / navegación
            ├── Páginas Astro por ruta
            ├── Componentes de presentación
            ├── Datos institucionales tipados (TypeScript)
            ├── Contenido editorial (Markdown/MDX, siguiente fase)
            └── CSS + JavaScript progresivo
```

No se requiere backend para el alcance informativo inicial. Trámites y consultas se derivan a canales institucionales. No se recolecta DNI, certificados ni documentación sensible.

### 7.1 Stack

- Astro, salida estática.
- TypeScript estricto para datos y rutas.
- CSS propio con custom properties y capas de estilo.
- JavaScript vanilla para menú y comportamiento sencillo.
- React/Motion solo como islas si una interacción compleja lo justifica.
- Markdown/MDX + validación de datos para novedades y páginas editoriales.
- Cloudflare Pages como destino inicial previsto.
- QA: `astro check`, build, Playwright, axe y Lighthouse.

GSAP/Three.js no se incorporan por moda: solo tras demostrar valor y compatibilidad con móvil y rendimiento.

### 7.2 Estructura de carpetas

```text
ISFDyT24-web/
├── docs/                 # Manuales, brief, arquitectura y decisiones
├── public/
│   ├── assets/
│   │   ├── brand/        # Escudo/logotipo institucional originales
│   │   └── images/       # Fotografías autorizadas y optimizadas
│   └── scripts/          # JS estático progresivo
├── src/
│   ├── components/       # Componentes UI reutilizables
│   ├── data/             # Carreras, navegación, institución, ingreso
│   ├── layouts/          # Shell global, metadata, header/footer
│   ├── pages/             # Rutas y páginas Astro
│   ├── scripts/          # Lógica cliente
│   └── styles/           # Tokens, base, componentes, motion
├── tests/                # Pruebas e2e y accesibilidad
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── README.md
```

### 7.3 Responsabilidades

| Módulo | Responsabilidad |
|---|---|
| `SiteLayout` | Estructura HTML, SEO, navegación, pie |
| `PageHero` | Encabezados editoriales interiores |
| `data/institution.ts` | Datos y URLs oficiales |
| `data/careers.ts` | Oferta académica validada |
| `data/navigation.ts` | Navegación común |
| `styles/tokens.css` | Paleta, tipografía, escala, retícula |
| `styles/site.css` | Componentes y responsive |
| `scripts/site.js` | Header y menú móvil accesible |

### 7.4 Flujo de datos

Datos institucionales y carreras viven en un único lugar. No duplicar fechas, turnos, requisitos o montos en páginas. Novedades se incorporan como colección con fecha, slug, autoría, fuente, imagen y crédito. No publicar contenido sin fuente.

## 8. Responsive y motion

Breakpoints de referencia: 640, 768, 1024, 1280 y 1440 px. Pruebas objetivo: 360×800, 390×844, 768×1024, 1366×768 y 1440×900. Mobile tiene composición propia, no solo reducción de desktop.

Motion: reveal corto de títulos, entrada de medios, cambio de header al scroll, aparición de secciones y microinteracciones. Respetar `prefers-reduced-motion`, evitar bloquear la lectura y mantener navegación utilizable sin JavaScript siempre que sea posible.

## 9. Accesibilidad, seguridad y rendimiento

Objetivo WCAG 2.2 AA; HTML semántico, foco visible, navegación por teclado, contraste validado, alt text, controles táctiles y movimiento reducido. Core Web Vitals objetivo: LCP ≤ 2,5 s; INP ≤ 200 ms; CLS ≤ 0,1. Imágenes AVIF/WebP con tamaños explícitos, carga diferida fuera del primer viewport y JS mínimo.

Sin trackers invasivos por defecto. No almacenar datos sensibles ni exponer secretos. Mantener dependencias actualizadas y enlaces comprobados.

## 10. Estado del proyecto en esta entrega

- Documentación rectora v0.3 consolidada.
- Estructura Astro y configuración inicial creadas.
- Portada editorial y páginas principales implementadas en código.
- Listado y fichas de siete profesorados implementados con datos tipados.
- Navegación responsive básica y comportamiento de menú escritos.
- Secciones de biblioteca, estudiantes, ingresantes, contacto e instituto implementadas.
- Marca original no falsificada; ubicación de activos preparada.
- Sin build/test/browser QA ejecutado todavía: requiere instalar dependencias en un entorno con acceso al registro npm.
- Sin despliegue: dominio, DNS y acceso al hosting pendientes.

## 11. Pendientes antes de producción

1. Extraer el escudo y logotipo originales con calidad suficiente del AIC o recibir archivos maestros.
2. Inspeccionar CSS/recursos del portal actual para identificar la tipografía del sitio, si existe.
3. Recibir fotos institucionales con permisos y créditos.
4. Confirmar teléfonos, correos, horarios, carreras, fechas y condiciones con Secretaría.
5. Confirmar dominio y acceso a hosting/DNS.
6. Definir responsable editorial para noticias y documentos.
7. Ejecutar build, pruebas de navegador, axe y Lighthouse.

## 12. Fuentes oficiales principales

- AIC 2024 (escudo/logotipo): https://isfdyt24-bue.infd.edu.ar/sitio/wp-content/uploads/2025/03/AIC-INSTITUCIONAL.pdf
- Portal oficial: https://isfdyt24-bue.infd.edu.ar/sitio/
- Datos institucionales: https://isfdyt24-bue.infd.edu.ar/sitio/datos-institucionales/
- Contacto: https://isfdyt24-bue.infd.edu.ar/sitio/contacto/
- Profesorados y planes: https://isfdyt24-bue.infd.edu.ar/sitio/profesorados-y-planes-de-estudio/
- Inscripción 2027: https://isfdyt24-bue.infd.edu.ar/sitio/inscripcion-a-ingresantes-a-carreras/
- Biblioteca: https://isfdyt24-bue.infd.edu.ar/sitio/servicios/
- Autoridades: https://isfdyt24-bue.infd.edu.ar/sitio/autoridades/
