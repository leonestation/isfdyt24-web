# ISFDyT N.º 24 “Bernardo Houssay” — Investigación y especificación preliminar
**Versión:** 0.2  
**Fecha de investigación:** 24 de noviembre de 2026  
**Estado:** investigación documental y especificación visual/técnica ampliada; pendiente de validación de activos institucionales y prototipo visual.

## 1. Objetivo

Rediseñar desde cero el sitio del **Instituto Superior de Formación Docente y Técnica N.º 24 “Bernardo A. Houssay”**, de Bernal, Quilmes, Buenos Aires.

El resultado debe ser institucional, contemporáneo, memorable, dinámico e interactivo, pero claro, accesible, rápido y confiable. La referencia de experiencia es [landonorris.com](https://landonorris.com/): narrativa visual, jerarquía tipográfica, transiciones, scroll storytelling y microinteracciones. **No se copia la estética de automovilismo**: se adapta el lenguaje de experiencia al contexto de una institución pública de educación superior.

Principios:
1. Institucional antes que decorativa.
2. Contenido real: no inventar carreras, fechas, autoridades, servicios, cifras ni noticias.
3. Interactividad útil.
4. Movimiento con propósito.
5. Rendimiento y accesibilidad.
6. Mobile-first.
7. Contenido mantenible y actualizable sin rehacer la web.

## 2. Fuentes consultadas

### Fuentes primarias institucionales
- [Sitio oficial](https://isfdyt24-bue.infd.edu.ar/sitio/)
- [Datos institucionales](https://isfdyt24-bue.infd.edu.ar/sitio/datos-institucionales/)
- [Autoridades](https://isfdyt24-bue.infd.edu.ar/sitio/autoridades/)
- [Profesorados y planes de estudio](https://isfdyt24-bue.infd.edu.ar/sitio/profesorados-y-planes-de-estudio/)
- [Plan de estudios](https://isfdyt24-bue.infd.edu.ar/sitio/plan-de-estudios/)
- [Inscripción 2027](https://isfdyt24-bue.infd.edu.ar/sitio/inscripcion-a-ingresantes-a-carreras/)
- [Biblioteca](https://isfdyt24-bue.infd.edu.ar/sitio/biblioteca/)
- [Contacto](https://isfdyt24-bue.infd.edu.ar/sitio/contacto/)
- [Constancias y trámites](https://isfdyt24-bue.infd.edu.ar/sitio/constancias/)
- [Instagram institucional @bernardoahoussay](https://www.instagram.com/bernardoahoussay/)
- Facebook institucional y grupo oficial: enlaces publicados desde el sitio del instituto.

### Fuentes secundarias de contexto y fotografía
- [Municipalidad de Quilmes: ampliación del edificio, 11/11/2022](https://www.quilmes.gov.ar/noticias/noticia.php?id_noti=4307)
- [Municipalidad de Quilmes: nuevas aulas y biblioteca, 22/08/2024](https://www.quilmes.gov.ar/noticias/noticia.php?id_noti=5347)
- [InfoQuilmes: inauguración de aulas y biblioteca, 24/08/2024](https://www.infoquilmes.com.ar/noticias/52594-inauguraron-aulas-y-una-biblioteca-en-el-isfdt-n0-24/)
- [UNQ: proyecto “Uniendo Voces”, 13/11/2026](https://www.unq.edu.ar/noticias/un-ano-mas-de-trabajo-asociativo-entre-el-isfdyt-24-y-el-proyecto-uniendo-voces-de-la-unq/)
- [UNQ: antecedentes de “Uniendo Voces”](https://ddhh.unq.edu.ar/uniendo-voces-el-isfdyt-no-24-de-bernal-y-la-unq/)

### Fuentes técnicas
- [Next.js App Router](https://nextjs.org/docs/app)
- [Astro en Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/)
- [Cloudflare Pages: configuración de builds](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Motion for React](https://motion.dev/docs/react)
- [Motion: accesibilidad](https://motion.dev/docs/react-accessibility)
- [Google: Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)

**Jerarquía:** el sitio institucional es la fuente principal para datos operativos. Las fuentes periodísticas y universitarias aportan contexto histórico, actividades y fotografías; no sustituyen la validación institucional.

## 3. Ficha institucional verificada

| Campo | Información publicada | Observación |
|---|---|---|
| Nombre | Instituto Superior de Formación Docente y Técnica N.º 24 | Oficial |
| Denominación | “Bernardo A. Houssay” | A veces abreviado |
| Dirección | Crámer 471, entre Sáenz Peña y Espora, Bernal, Buenos Aires | Confirmada |
| Atención general | Lunes a viernes: 8–12, 13–17 y 18–22 | Confirmar si aplica a todas las áreas |
| Teléfono general publicado | 4388-0864 | Datos institucionales |
| Teléfono de Secretaría | 11-4696-8765 | Página de contacto |
| Correo institucional | isfdyt24quilmes@abc.gob.ar | Datos institucionales |
| Correo de Biblioteca | biblioteca24bernal@gmail.com | Contacto |
| Instagram | @bernardoahoussay | Directorio provincial |
| Facebook | Página institucional y grupo oficial | Enlaces desde el sitio |

### Discrepancias que deben resolverse
- Se publican dos teléfonos: **4388-0864** como general y **11-4696-8765** para Secretaría.
- Hay distintos correos para consultas generales y trámites. La página de constancias publica `secretariaisfdyt24@gmail.com`, mientras Datos institucionales publica `isfdyt24quilmes@abc.gob.ar`.
- La web nueva debe separar los contactos por área y aclarar para qué sirve cada uno. No elegir arbitrariamente uno y borrar los demás.
- Antes de publicar, solicitar confirmación institucional de teléfonos y correos vigentes.

## 4. Oferta académica documentada

La sección oficial de planes de estudio enumera siete profesorados:

1. Profesorado en Educación Inicial.
2. Profesorado en Educación Primaria.
3. Profesorado para el Tercer Ciclo de la EGB y la Educación Polimodal en Matemática.
4. Profesorado de Tercer Ciclo de la EGB y la Educación Polimodal en Biología con Trayecto en Ciencias Naturales.
5. Profesorado de Tercer Ciclo de la EGB y la Educación Polimodal en Física con Trayecto en Ciencias Naturales.
6. Profesorado de Tercer Ciclo de la EGB y la Educación Polimodal en Química con Trayecto en Ciencias Naturales.
7. Profesorado para la Educación General Básica y Polimodal en Idioma Inglés.

### Tecnicatura en Análisis de Sistemas: pendiente de confirmación
Hay referencias en información institucional complementaria y prensa anterior; la página de autoridades identifica una jefatura de área de Análisis de Sistemas. Sin embargo, la lista actual de planes de estudio consultada no la enumera junto a los siete profesorados.

**Decisión:** no mostrarla como carrera con inscripción abierta hasta que el instituto confirme vigencia, plan, duración, modalidad y disponibilidad para 2027.

### Datos requeridos por ficha de carrera
- Nombre oficial y título que otorga.
- Duración, modalidad, sede y turnos.
- Perfil del egresado y alcances del título.
- Plan de estudios descargable.
- Requisitos de ingreso.
- Inscripción vigente.
- Correo o canal de consulta.

No inferir datos faltantes. Los PDF de planes enlazados desde el sitio devolvieron errores 404 durante esta investigación; hay que conseguir archivos válidos antes de enlazarlos.

## 5. Inscripción 2027 — información publicada al 24/11/2026

La institución anuncia inscripción a partir del **24 de noviembre de 2026**.

Horarios:
- Mañana: 9:00 a 11:00.
- Tarde: 14:00 a 16:00.
- Vespertino: 19:00 a 21:00.
- La página indica que los horarios aplican a todas las carreras.

Receso de inscripciones: el instituto informa que no atenderá desde el **30/12/2026 hasta el 11/02/2027**.

Documentación publicada:
- DNI: original y fotocopia.
- Título secundario: original y fotocopia; o certificado de título en trámite; o certificado de alumno regular.
- Tres fotos carnet 4×4.
- Planilla descargada desde la página institucional.
- Documentación en folio oficio.
- Cuota anual de cooperadora informada en $50.000, abonable total o fraccionada.

**Advertencia:** fechas, importes y requisitos deben tener fecha de última actualización y ser editables desde una fuente centralizada. No dejar los datos de 2027 como información permanente.

### Experiencia propuesta para Ingresantes
- Estado de inscripción y fechas visibles.
- Selector por carrera.
- Horarios y lugar de presentación.
- Checklist interactivo de documentación.
- Descarga de planilla oficial.
- Preguntas frecuentes.
- Enlace al grupo oficial y redes.
- Aviso de receso.
- Fecha de actualización.

El checklist puede guardar estado local en el navegador, sin pedir datos personales ni recibir documentos.

## 6. Servicios y trámites

### Biblioteca
La página institucional la describe como biblioteca especializada vinculada a las carreras. Informa 7.500 libros, 300 DVD, 180 CD, además de cassettes, mapas, láminas y materiales concretos. También menciona la incorporación del fondo al sistema AGUAPEY.

No publicar cifras mayores que las de la página oficial sin validar su vigencia.

Funciones sugeridas:
- Presentación y servicios.
- Horarios y requisitos, una vez confirmados.
- Catálogo, si hay URL vigente.
- Contacto: `biblioteca24bernal@gmail.com`.
- Recursos digitales.

### Constancias y trámites
La sección institucional incluye:
- Constancia de alumno regular.
- Constancia de inscripción a carrera.
- Analítico y porcentaje de materias.
- Equivalencias.
- Constancias de observaciones y prácticas.
- Constancia de ayudantía.
- Constancia de asistencia a exámenes.
- Consulta de estado y veracidad de títulos.

Algunos pedidos se realizan por correo de preceptoría y ciertas constancias requieren firma presencial. La web nueva debe explicar qué se solicita por correo, qué se descarga y qué requiere presencia física. No crear formularios que prometan tramitar gestiones sin integración real.

### Otros accesos institucionales existentes
Autoridades, ubicación, horarios, mesas de examen, Régimen Académico Marco, Acuerdo Institucional de Convivencia, Régimen de Evaluación, protocolos y normativas, Consejo Académico Institucional, resoluciones y comunicados, documentación docente, cooperadora, Campus Virtual, S.A.D.I.S. y Biblioteca Digital.

Ordenar los accesos por perfil: ingresantes, estudiantes, docentes y personal.

## 7. Historia y actualidad documentadas

- **Fundación:** una nota periodística de 2024 informa que el instituto fue fundado en abril de 1968. La misma nota menciona más de 3.400 estudiantes en ese momento; no presentar esa matrícula como cifra actual sin confirmación.
- **2022:** inauguración de ampliación de planta alta con cinco aulas, sanitarios y dependencia de Preceptoría.
- **2024:** inauguración de dos nuevas aulas, biblioteca y sanitarios en planta baja.
- **2026:** la UNQ publicó el 13/11/2026 una nota sobre el trabajo conjunto con el proyecto “Uniendo Voces”, con producción de radioteatros como herramienta pedagógica en el Profesorado de Educación Primaria. La publicación indica que la articulación lleva nueve años.

Este material permite una línea de tiempo institucional y una sección de vida académica real. Cada nota debe mostrar fecha, fuente y enlace original.

## 8. Identidad visual y activos

### Identidad a preservar
- Escudo original.
- Nombre completo.
- Azul y blanco institucionales, refinados a partir del escudo y material oficial.
- Tono público, educativo, profesional y cercano.

No redibujar el escudo con IA ni sustituirlo por un ícono genérico. Conseguir SVG, PNG de alta resolución o PDF vectorial.

### Fotografías
Prioridad:
1. Fotos originales proporcionadas por el instituto.
2. Fotos de Municipio o medios locales que documenten el edificio y actividades, respetando derechos y atribución.
3. Fotos de proyectos con instituciones asociadas, con autorización.
4. Stock o imágenes generadas solo para ilustrar conceptos de carreras cuando no haya material institucional adecuado.

No presentar stock como si fueran alumnos, docentes o instalaciones reales.

### Material encontrado
Hay fotos de la ampliación, biblioteca, edificio y actividades en publicaciones municipales y medios locales. El escudo azul y blanco aparece en material institucional, pero no se localizó todavía un archivo limpio y descargable.

### Inventario obligatorio de activos
Para cada archivo: nombre, autor/fuente, URL original, permiso/condición de uso, pie de foto, texto alternativo y uso previsto. No hotlinkear imágenes de terceros como solución final: alojar localmente solo cuando los permisos lo permitan, optimizar y atribuir.

## 9. Análisis de la referencia Lando Norris

Sitio: [landonorris.com](https://landonorris.com/)

Recursos observados:
- Hero de gran impacto.
- Tipografía de gran escala y jerarquías fuertes.
- Narrativa progresiva durante el scroll.
- Composición editorial y tratamiento de imágenes.
- Secciones que se revelan o transforman al entrar en pantalla.
- Navegación y transiciones con personalidad.
- Microinteracciones y estados hover/tap.
- Separación clara de categorías.
- Ritmo visual alternado: bloques amplios, contenido compacto y pausas.

Traducción al instituto:

| Recurso de referencia | Adaptación |
|---|---|
| Hero cinematográfico | Foto real del edificio o comunidad, escudo y mensaje institucional |
| Narrativa de marca | Historia, formación, comunidad y futuro profesional |
| Scroll storytelling | Recorrido por carreras, vida institucional, proyectos y servicios |
| Galerías | Edificio, biblioteca, actividades y proyectos documentados |
| Navegación dinámica | Menú claro por necesidades |
| Microinteracciones | Estados de botones, tarjetas, filtros, acordeones |
| Estadísticas | Solo cifras verificadas y fechadas |
| Secciones temáticas | Estudiar, Vida institucional, Comunidad y Recursos |

No incorporar WebGL/3D pesado por espectacularidad. Solo se justifica si aporta comprensión o identidad y no degrada rendimiento, accesibilidad ni móviles.

## 10. Arquitectura de información propuesta

### Navegación
1. Inicio.
2. El Instituto: quiénes somos, historia, autoridades, ubicación.
3. Carreras: catálogo, fichas y planes.
4. Ingresantes: inscripción, requisitos y preguntas frecuentes.
5. Estudiantes: calendario/mesas, constancias, régimen académico, normativas, campus y S.A.D.I.S.
6. Biblioteca.
7. Novedades.
8. Contacto.

Accesos frecuentes (Inscripción, Carreras, Trámites, Campus y Contacto) disponibles desde el inicio y menú móvil.

### Página de inicio: narrativa propuesta
1. Barra superior de avisos.
2. Header con escudo y navegación.
3. Hero con fotografía real y mensaje institucional.
4. Accesos rápidos.
5. Carreras destacadas.
6. Bloque editorial sobre formación y comunidad.
7. Vida institucional: proyectos y articulaciones.
8. Historia breve / línea de tiempo.
9. Biblioteca y recursos.
10. Novedades verificadas.
11. CTA de inscripción/contacto.
12. Footer con datos, mapa y redes.

### Carreras
Búsqueda y filtros funcionales; tarjetas con resumen y acceso a detalle; ficha individual con plan, título, duración, turnos y requisitos confirmados.

### Novedades
Listado editorial con filtros, fecha, imagen optimizada, fuente y enlace original. Sin contenido ficticio o de relleno.

## 11. Interacciones requeridas

| Componente | Comportamiento |
|---|---|
| Navegación | Menú desplegable/overlay accesible, teclado y móvil |
| Header | Cambia al hacer scroll sin saltos de layout |
| Hero | Entrada visual cuidada y CTA funcional; sin autoplay intrusivo |
| Accesos rápidos | Navegación directa |
| Carreras | Búsqueda y filtros |
| Fichas | Acordeones o tabs para plan, perfil, requisitos |
| Inscripción | Checklist, selector, fechas |
| Novedades | Filtros y enlaces funcionales |
| Galería | Lightbox accesible, teclado y gestos táctiles |
| FAQ | Acordeones semánticos |
| Contacto | `mailto:`, `tel:`, mapa y redes probados |
| Calendario | Filtros solo si hay datos oficiales actualizados |
| Volver arriba | Aparece tras scroll sin tapar contenido |

Prohibido: botones inertes, formularios falsos, contadores sin fuente, fechas duplicadas en varios archivos, carruseles automáticos molestos o animaciones que bloqueen lectura/navegación.

## 12. Propuesta tecnológica

### Decisión recomendada: Astro + React + TypeScript + Motion

El sitio es principalmente institucional y editorial. **Astro** es la recomendación principal porque genera HTML estático por defecto, evita JavaScript innecesario y permite incorporar componentes React selectivamente (“islands”) para filtros, menú, galerías y widgets. Cloudflare documenta un flujo oficial de Astro en Pages y también permite SSR con adaptador si más adelante hace falta.

| Capa | Tecnología | Uso |
|---|---|---|
| Framework | Astro | Páginas, rutas y generación del sitio |
| UI interactiva | React | Componentes complejos con estado |
| Lenguaje | TypeScript | Tipado y prevención de errores |
| Animación | Motion (`motion/react`) | Transiciones, gestos y scroll |
| Efectos simples | CSS moderno | Hover, focus y transiciones ligeras |
| Estilos | CSS organizado / módulos | Diseño mantenible |
| Iconos | Lucide | Iconografía |
| Contenido | Markdown/MDX o content collections | Noticias, carreras y páginas |
| Hosting | Cloudflare Pages | Publicación |
| Versionado | Git + GitHub | Historial y despliegues |

### Por qué no Next.js automáticamente
Next.js es sólido para aplicaciones React completas y ofrece Server Components, rutas y funciones de servidor. Pero para una web institucional mayormente editorial puede sumar complejidad de runtime y despliegue sin beneficio inmediato. Cloudflare permite Next.js con opciones específicas y exportación estática, pero Astro encaja más directamente con el contenido y el hosting estático previsto.

No elegir tecnología por moda. Si luego se requiere autenticación, panel complejo, datos privados o integraciones de servidor, evaluar backend o SSR por separado.

### Motion y animación
Motion se utilizará para entradas/salidas, scroll, transiciones de layout, gestos, menús y galerías. CSS para microinteracciones sencillas. GSAP/WebGL no se incorporan por defecto; solo con prototipo que demuestre mejora y sin penalización.

## 13. Dirección visual

Concepto de trabajo: **“Una institución con historia, una comunidad en movimiento y formación para el futuro.”**

Debe sentirse contemporánea, académica, humana, pública, abierta, segura y profesional.

- **Paleta:** azul profundo, azul medio, celeste, blanco y neutros. Definir valores finales desde el escudo original.
- **Tipografía:** display de carácter para titulares y sans-serif legible para cuerpo/UI; escala fluida con `clamp()`.
- **Composición:** hero amplio, retícula editorial asimétrica pero consistente, márgenes generosos, tarjetas propias para carreras, bloques alternados y fotos bien recortadas.
- **Identidad:** recursos gráficos derivados del escudo o arquitectura institucional; evitar decoración genérica.

## 14. Accesibilidad, SEO y rendimiento

### Accesibilidad
Objetivo de referencia: WCAG 2.2 AA.
- Contraste suficiente, teclado y foco visible.
- HTML semántico, etiquetas y estados accesibles.
- Texto alternativo.
- Subtítulos/transcripciones cuando corresponda.
- Respetar `prefers-reduced-motion`.
- No depender solo de hover.
- Controles táctiles adecuados.
- Errores de formularios comprensibles.

### SEO
- Títulos/descripciones únicos.
- Open Graph.
- URLs legibles, sitemap y robots.txt.
- Datos estructurados apropiados.
- Canonical.
- Jerarquía correcta de encabezados.
- Alt descriptivo e interlinking entre carreras, inscripción, noticias y trámites.

### Objetivos de Core Web Vitals
- LCP ≤ 2,5 s.
- INP ≤ 200 ms.
- CLS ≤ 0,1.

Medidas: AVIF/WebP, tamaños responsivos, lazy loading bajo el primer pantallazo, JavaScript selectivo, fuentes optimizadas, evitar video autoplay pesado y medir con Lighthouse/PageSpeed.

## 15. Seguridad, privacidad y operación

- No recolectar DNI, certificados, analíticos ni datos sensibles en formularios propios.
- Enlazar a canales institucionales confirmados.
- Evitar trackers innecesarios.
- Mantener dependencias actualizadas.
- Configurar headers de seguridad cuando corresponda.
- Validar enlaces y descargas.
- No exponer claves/tokens.
- Mantener backups y documentación de actualización.
- Separar contenido del diseño para actualizar fechas sin tocar componentes.

## 16. Plan de trabajo posterior a la aprobación

### Fase 1 — Cerrar investigación
Confirmar contactos, carreras 2027, Análisis de Sistemas, planes PDF, escudo, fotos y permisos, redes oficiales y responsables de actualización.

### Fase 2 — Diseño
Mapa del sitio, wireframes desktop/mobile, sistema visual y prototipos de Inicio, Carrera e Inscripción. Revisar el diseño antes de programar todo.

### Fase 3 — Desarrollo
Crear Astro; integrar React/Motion selectivamente; construir páginas y componentes; cargar contenido verificado; optimizar activos e implementar interacciones.

### Fase 4 — Pruebas
Build de producción; pruebas en Chrome, Edge, Firefox y Safari cuando sea posible; móviles/tablets; teclado; enlaces/descargas; Lighthouse; revisión de contenido.

### Fase 5 — Publicación
GitHub, Cloudflare Pages, configuración de build, preview deployment, aprobación visual/funcional y publicación en dominio definitivo cuando haya acceso.

## 17. Criterios de aceptación

- [ ] Escudo e identidad correctos.
- [ ] Diseño propio, no plantilla genérica.
- [ ] Home con narrativa y jerarquía.
- [ ] Menú de escritorio y móvil funcional.
- [ ] Todas las interacciones hacen lo que anuncian.
- [ ] Carreras y datos confirmados.
- [ ] Inscripción correcta y actualizable.
- [ ] Descargas válidas.
- [ ] Teléfonos, correos, mapa y redes probados.
- [ ] Fotos con fuente y permiso adecuados.
- [ ] Sin contenido ficticio.
- [ ] Respeta movimiento reducido.
- [ ] Navegable con teclado.
- [ ] Mobile revisado.
- [ ] Build sin errores.
- [ ] Probado en navegador; no alcanza con revisar sintaxis o ZIP.
- [ ] Auditoría básica de rendimiento y accesibilidad.
- [ ] Preview Cloudflare abierto y revisado.
- [ ] Guía de mantenimiento para noticias, carreras y fechas.

## 18. Riesgos y preguntas abiertas

1. Falta el archivo limpio del escudo.
2. Falta confirmar permisos de fotos y obtener material propio.
3. Confirmar carreras activas 2027, especialmente Análisis de Sistemas.
4. Los PDF enlazados desde planes devolvieron 404.
5. Hay teléfonos y correos distintos según la sección.
6. Definir responsable de noticias, calendario y documentos.
7. Confirmar dominio, hosting y acceso a DNS/Cloudflare.
8. Definir si basta actualización Markdown o se requiere panel editorial.

## 19. Decisiones propuestas para aprobación

| Tema | Propuesta |
|---|---|
| Enfoque visual | Editorial/cinematográfico, inspirado en Lando Norris y adaptado a educación |
| Framework | Astro |
| Interactividad | React + TypeScript |
| Animaciones | Motion + CSS |
| Hosting | Cloudflare Pages |
| Contenido | Markdown/MDX y datos centralizados |
| Estructura | Sitio multipágina con inicio de alto impacto |
| Imágenes | Material institucional real y autorizado |
| Análisis de Sistemas | No publicar como oferta 2027 hasta confirmar |
| Validación | Aprobar investigación y especificación antes de escribir código |

**Estado:** documento de investigación y especificación preliminar. No es todavía el diseño final ni el proyecto desarrollado. El paso siguiente es revisar las decisiones abiertas y aprobar este documento; después comienza el diseño y recién entonces el desarrollo.

---

# PARTE II — DIRECCIÓN DE ARTE, EXPERIENCIA VISUAL Y ESPECIFICACIÓN DE IMPLEMENTACIÓN

**Versión:** 0.2 — ampliación orientada a diseño y tecnología  
**Objetivo de esta revisión:** convertir la idea general de “web dinámica” en una dirección de arte concreta, un sistema visual medible, una experiencia de navegación escenificada y una arquitectura frontend capaz de ejecutarla.

> **Principio rector:** el sitio no debe parecer una plantilla institucional a la que se le agregaron animaciones. Debe sentirse como una experiencia digital diseñada a medida para el Instituto 24: editorial, cinematográfica, táctil, contemporánea y con una identidad reconocible incluso antes de leer el nombre.

## 20. Dirección creativa: concepto visual

### 20.1 Concepto rector — “Conocimiento en movimiento”

La idea visual combina tres dimensiones del instituto:

- **Legado:** institución fundada en 1968, identidad pública y continuidad histórica.
- **Comunidad:** estudiantes, docentes, biblioteca, proyectos, aulas y vínculos territoriales.
- **Proyección:** formación docente y técnica, conocimiento aplicado y futuro profesional.

La experiencia debe traducir estos conceptos en un lenguaje visual de movimiento, capas, profundidad, ritmo editorial y fotografía documental. No debe recurrir a clichés escolares (pizarrones decorativos, lápices gigantes, ilustraciones infantiles, birretes genéricos) ni a estética corporativa de banco/consultora.

### 20.2 Personalidad visual

| Atributo | Traducción visual | Evitar |
|---|---|---|
| Institucional | Escudo, datos precisos, retícula consistente | Apariencia gubernamental anticuada |
| Contemporáneo | Tipografía expresiva, composición editorial | Tendencias visuales gratuitas |
| Humano | Fotografía documental y relatos reales | Personas de stock presentadas como comunidad propia |
| Dinámico | Transiciones, scroll narrativo, cambios de escala | Movimiento constante y efectos de feria |
| Académico | Jerarquía, claridad, recursos y documentación | Minimalismo vacío que oculte información |
| Público y cercano | Lenguaje claro, accesos directos | Marketing agresivo o tono de marca comercial |

### 20.3 Referencias de experiencia

- **Lando Norris:** tomar como referencia la energía, ritmo, escala tipográfica, navegación inmersiva, continuidad entre secciones y sensación de sitio hecho a medida. No copiar sus colores, gráficos, tono deportivo ni assets.
- **Editorial digital contemporáneo:** grandes titulares, fotografías de ancho variable, pies de foto, composiciones asimétricas controladas y lectura por capítulos.
- **Experiencias culturales/museísticas:** narrativa por scroll, transiciones entre capítulos, cronologías y uso de material documental.
- **Sistemas de diseño institucionales modernos:** accesibilidad, navegación predecible, lectura rápida y consistencia en páginas interiores.

Las referencias son principios de dirección, no plantillas que se deban clonar.

## 21. Sistema visual (Design System)

### 21.1 Paleta cromática — tokens iniciales

Los valores definitivos deben calibrarse contra el escudo original y material institucional. Los siguientes son **tokens de exploración**, no una afirmación de los colores oficiales exactos.

| Token | Valor inicial | Uso |
|---|---|---|
| `--color-ink` | `#071B33` | Fondo profundo, texto sobre fondos claros |
| `--color-navy` | `#0B2C50` | Navegación, secciones institucionales |
| `--color-blue` | `#145A9C` | Acciones principales, enlaces |
| `--color-sky` | `#62B5E5` | Acentos, líneas, estados destacados |
| `--color-ice` | `#EAF4FA` | Superficies suaves |
| `--color-paper` | `#F7F8F6` | Fondo claro editorial |
| `--color-white` | `#FFFFFF` | Superficies y texto invertido |
| `--color-muted` | `#647487` | Texto secundario con contraste validado |
| `--color-line` | `#D8E1E8` | Bordes y separadores |

Reglas:
- El azul profundo es el ancla de identidad; el celeste funciona como acento, no como fondo permanente.
- Reservar el color más saturado para llamadas a la acción, estados activos y detalles importantes.
- Alternar capítulos claros y oscuros para crear ritmo y evitar una página monocromática plana.
- No usar gradientes como decoración indiscriminada. Si se usan, deben ser sutiles y derivar de la paleta.
- Validar contraste WCAG 2.2 AA en cada combinación real; no asumir que un azul claro funciona como texto sobre blanco.

### 21.2 Tipografía

Sistema propuesto de dos familias, con carga local o subset optimizado:

- **Display/titulares:** `Manrope` o `Plus Jakarta Sans` en pesos 600–800. Alternativa de carácter editorial: `Space Grotesk`, solo si mantiene legibilidad en español.
- **Texto/UI:** `Inter` o `Source Sans 3` en pesos 400–600.
- **Datos/etiquetas técnicas:** la misma familia UI con `font-variant-numeric: tabular-nums`.

No cargar cuatro o cinco familias. Preferir WOFF2 locales, subconjuntos Latin/Latin-ext, `font-display: swap` y pesos realmente usados. Definir fallback de sistema.

Escala fluida orientativa:

| Token | Desktop | Mobile | Uso |
|---|---|---|---|
| `display-xl` | `clamp(3.8rem, 8.5vw, 8.5rem)` | `clamp(3rem, 15vw, 5rem)` | Titular hero |
| `display-lg` | `clamp(3rem, 6vw, 6rem)` | `clamp(2.6rem, 11vw, 4.2rem)` | Apertura de capítulo |
| `heading-1` | `clamp(2.5rem, 4.4vw, 4.5rem)` | `clamp(2.1rem, 9vw, 3.4rem)` | Título de página |
| `heading-2` | `clamp(1.8rem, 3vw, 3rem)` | `clamp(1.6rem, 7vw, 2.4rem)` | Secciones |
| `heading-3` | `1.35–1.75rem` | `1.25–1.5rem` | Tarjetas y bloques |
| `body-lg` | `1.125–1.25rem` | `1.05–1.15rem` | Bajadas y destacados |
| `body` | `1rem–1.125rem` | `1rem` | Lectura |
| `meta` | `0.75–0.875rem` | `0.75–0.875rem` | Fecha, categoría, etiqueta |

Titulares display con interlineado compacto (`0.9–1.05`), párrafos con `1.55–1.75`. Limitar ancho de lectura a aproximadamente 65–75 caracteres.

### 21.3 Retícula, espaciado y proporciones

- Sistema base de espaciado: múltiplos de 4 px.
- Contenedor máximo: `1440–1520px`, con márgenes fluidos `clamp(20px, 5vw, 88px)`.
- Retícula desktop: 12 columnas; tablet: 8; móvil: 4.
- Gutter desktop: `24–32px`; tablet: `20px`; móvil: `16px`.
- Secciones principales con padding vertical fluido `clamp(80px, 12vw, 180px)`; no usar el mismo alto para todos los bloques.
- Radios: sistema reducido (6, 12, 20 px); evitar que todas las superficies sean tarjetas redondeadas.
- Bordes finos y separadores tipográficos para dar estructura editorial.
- Usar `min()`, `max()`, `clamp()`, CSS Grid y Flexbox; no maquetar con posiciones absolutas salvo capas decorativas controladas.

### 21.4 Lenguaje gráfico

Desarrollar una gramática visual propia a partir de:
- Geometrías del escudo, una vez obtenido el vector original.
- Líneas de trayectoria/recorrido como metáfora de formación y progreso, sin imitar circuitos de carreras.
- Numeración editorial de capítulos (`01 / Instituto`, `02 / Carreras`, etc.).
- Tramas, líneas, recortes y bloques tipográficos derivados de la retícula.
- Sellos o marcas de sección discretas, nunca sustitutos del escudo oficial.
- Iconografía lineal consistente (Lucide o set SVG propio), con stroke uniforme.

No crear un logotipo nuevo ni alterar proporciones del escudo. El escudo se utiliza como activo institucional independiente.

## 22. Dirección de fotografía, video y composición

### 22.1 Fotografía

La fotografía es el principal recurso emocional. Se necesita un inventario de material real: fachada, pasillos, biblioteca, aulas, actividades, proyectos, estudiantes/docentes con autorización y detalles arquitectónicos.

Tratamiento:
- Fotografía documental, natural, con luz real; evitar poses de banco de imágenes.
- Recortes amplios y encuadres con espacio negativo para titulares.
- Alternar planos generales de contexto, retratos ambientales y detalles.
- Corrección de color coherente, sin filtros azules agresivos que falseen la escena.
- Cada imagen con `object-position` ajustado por breakpoint y foco del sujeto.
- Los retratos identificables requieren autorización de uso; si no existe, no publicar.

### 22.2 Hero visual

El hero debe ser una escena completa, no simplemente un título sobre una foto de fondo.

Composición de referencia:
1. Header transparente o integrado, con transición a superficie sólida al desplazarse.
2. Fotografía real en gran formato, con overlay cuidadosamente calibrado para legibilidad.
3. Etiqueta pequeña de identificación institucional.
4. Titular de escala dominante en 2–4 líneas, con quiebre de línea deliberado.
5. Bajada breve y dos acciones claras: `Conocé las carreras` y `Ingresantes 2027` (fechas y disponibilidad sujetas a actualización).
6. Indicador de continuidad/scroll discreto.
7. Elemento gráfico propio (línea, número, recorte o máscara) que conecte visualmente con el capítulo siguiente.

El hero no debe ocupar necesariamente el 100% del viewport en todos los dispositivos. En móvil, priorizar que el titular y las acciones queden visibles sin un scroll excesivo.

### 22.3 Video y movimiento de imagen

- Video de fondo solo si existe material institucional de calidad y autorización.
- Nunca autoplay con audio.
- Entregar poster estático y versión reducida para conexiones lentas.
- Respetar `prefers-reduced-motion` y `Save-Data` cuando sea detectable.
- No descargar video de varios MB antes de que sea necesario.
- En móvil puede reemplazarse por una imagen fija.

### 22.4 Tratamiento de imágenes responsivas

- AVIF como formato preferido, WebP de fallback y JPEG/PNG solo por compatibilidad/activos originales.
- `srcset`/`sizes`, dimensiones intrínsecas, `aspect-ratio` para evitar CLS.
- `fetchpriority="high"` solo para la imagen LCP real.
- `loading="lazy"` debajo del primer viewport.
- Generar variantes de 480, 768, 1280 y 1920 px según necesidad.
- No hotlinkear activos externos en producción.

## 23. Experiencia narrativa de la página de inicio — storyboard

La home debe funcionar como un recorrido visual de capítulos, no como una pila de módulos repetidos.

| Escena | Contenido | Dirección visual | Interacción/movimiento |
|---|---|---|---|
| 00. Umbral | Aviso institucional prioritario | Barra compacta y tipografía clara | Cierre/lectura accesible si corresponde |
| 01. Apertura | Nombre, escudo, frase y CTA | Hero fotográfico a sangre, display gigante | Entrada de texto por bloques; imagen con movimiento mínimo |
| 02. Accesos | Carreras, inscripción, trámites, campus | Banda de navegación funcional de alto contraste | Hover/tap con respuesta inmediata |
| 03. Formación | Presentación de la propuesta académica | Titular editorial + composición asimétrica | Revelado progresivo y cambio de escala leve |
| 04. Carreras | Catálogo de oferta | Paneles visuales diferenciados, no tarjetas idénticas | Filtros, búsqueda y transiciones de layout |
| 05. Comunidad | Actividad académica real | Fotografía documental en mosaico modular | Galería/lightbox accesible |
| 06. Historia | Fundación y evolución edilicia | Línea de tiempo horizontal en desktop, vertical en móvil | Progreso ligado al scroll sin bloquearlo |
| 07. Proyectos | Articulaciones y actividades | Caso editorial destacado con fuente | Entrada de imagen y texto por capas |
| 08. Biblioteca | Servicio y recursos | Imagen de espacio real + datos validados | CTA y acceso al catálogo si existe |
| 09. Novedades | Noticias verificadas | Feed editorial, fechas y etiquetas | Filtros por categoría/fecha si hay volumen |
| 10. Cierre | Inscripción/contacto | Bloque de color institucional contundente | CTA primario y secundario |
| 11. Footer | Datos, redes, mapa y enlaces | Footer oscuro estructurado por columnas | Estados hover/focus y enlaces claros |

Regla de ritmo: alternar escenas de impacto, contenido informativo y pausas visuales. No hacer que cada sección sea un panel gigante animado.

## 24. Especificación de motion design

### 24.1 Principios

- El movimiento comunica jerarquía, continuidad, respuesta o cambio de estado.
- La interacción debe responder rápido; no retrasar navegación para completar una animación.
- No animar todo al entrar en pantalla. Reservar los efectos más expresivos para hero, transiciones de capítulo y elementos destacados.
- Las animaciones decorativas no pueden competir con lectura, foco ni controles.
- Evitar scroll hijacking, scroll horizontal forzado y cursores personalizados que sustituyan el cursor nativo.

### 24.2 Tokens de duración y easing

| Token | Duración | Aplicación |
|---|---:|---|
| `instant` | 100–140 ms | Hover/focus simple |
| `fast` | 160–220 ms | Botones, iconos, estados |
| `normal` | 240–360 ms | Menús, acordeones, filtros |
| `emphasis` | 450–700 ms | Entrada de secciones y paneles |
| `story` | 700–1100 ms | Hero o transición narrativa puntual |

Curvas sugeridas: `cubic-bezier(.22,1,.36,1)` para entradas; `cubic-bezier(.4,0,.2,1)` para cambios estándar. No utilizar duraciones largas para acciones repetidas.

### 24.3 Catálogo de animaciones

- **Header:** reducción sutil de altura/superficie al pasar un umbral de scroll; no saltar ni cambiar la posición del layout.
- **Hero:** stagger de etiqueta, titular, bajada y CTAs; máscara/clip de imagen si la composición lo permite.
- **Reveal:** opacidad + desplazamiento vertical de 12–24 px, una sola vez, con viewport margin generoso.
- **Parallax:** desplazamiento de imagen muy leve y solo en desktop; desactivado en móvil/reduced motion.
- **Carreras:** transición de layout y opacidad al filtrar; conservar foco y orden de lectura.
- **Acordeones:** animar altura/opacity sin ocultar contenido a tecnologías asistivas.
- **Galería:** modal con transición de escala/opacidad, bloqueo de scroll, foco atrapado y Escape.
- **Línea de tiempo:** indicador de progreso visual no imprescindible para comprender el contenido.
- **Botones:** feedback de presión, hover y foco; no depender exclusivamente de hover.

### 24.4 Accesibilidad del movimiento

- Implementar una variante global de movimiento reducido con `prefers-reduced-motion: reduce`.
- En ese modo, sustituir parallax y transiciones espaciales por cambios de opacidad mínimos o estados instantáneos.
- No usar flashes, zooms agresivos ni movimiento continuo.
- Animaciones no deben durar más de lo necesario ni impedir que el usuario avance.
- No animar automáticamente carruseles o contenido que requiera lectura.

## 25. Arquitectura de interacción y navegación

### 25.1 Navegación principal

- Header persistente con marca, navegación desktop y CTA destacado.
- Menús desplegables solo cuando haya subniveles reales; apertura por teclado, click y hover como mejora, nunca hover exclusivo.
- En móvil, menú fullscreen/overlay con navegación vertical, jerarquía clara y cierre visible.
- Mantener foco dentro del overlay, cerrar con Escape y devolver foco al disparador.
- Indicador de página activa y breadcrumbs en páginas interiores.

### 25.2 Componentes interactivos

| Componente | Comportamiento requerido | Implementación preferida |
|---|---|---|
| Menú móvil | Overlay, focus management, Escape | React + Motion |
| Buscador de carreras | Filtrado inmediato, vacío y limpiar | React + TypeScript |
| Filtros | Estado URL opcional si mejora compartir | React; query params |
| Acordeón FAQ | Semántica y teclado | HTML `details/summary` o React accesible |
| Checklist | Estado local, reinicio, progreso | React + `localStorage` opcional |
| Galería | Lightbox, teclado, touch | React + Motion |
| Tabs | Navegación por teclado y ARIA | React |
| Cronología | Progreso visual no bloqueante | CSS + Motion |
| Aviso prioritario | Descartable solo si no contiene información esencial | React |
| Volver arriba | Aparece tras scroll y no tapa UI | CSS/JS mínimo |

No incorporar un cursor custom, scroll suave obligatorio ni un loader de entrada que demore el acceso. Si se añade una pantalla de transición, debe durar menos de 300 ms, no bloquear navegación y ser eliminable si afecta rendimiento.

## 26. Arquitectura técnica propuesta — nivel de implementación

### 26.1 Stack principal

| Capa | Tecnología | Decisión y alcance |
|---|---|---|
| Framework | Astro (versión estable vigente al iniciar) | SSG por defecto; rutas y páginas de contenido |
| UI | React + TypeScript | Solo componentes con estado/gestos complejos |
| Motion | Motion for React (`motion/react`) | Transiciones, gestos, layout y scroll puntual |
| Estilos | CSS moderno + CSS Modules o capas CSS | Tokens globales y estilos por componente; evitar utility soup |
| Contenido | Astro Content Collections + Markdown/MDX | Noticias, carreras, documentos y páginas estructuradas |
| Iconos | Lucide React o SVG propio | Set consistente y tree-shaking |
| Imágenes | `astro:assets` / pipeline de imágenes | Variantes responsivas y formatos modernos |
| Validación | Zod (integrado con content collections) | Esquemas de contenido y frontmatter |
| Calidad | ESLint + Prettier + TypeScript strict | Calidad estática |
| Tests | Vitest + Playwright | Lógica y flujos E2E |
| Auditoría | Lighthouse CI / axe-core | Rendimiento, SEO y accesibilidad |
| Versionado | Git + GitHub | PRs, historial y preview deployments |
| Hosting | Cloudflare Pages | Sitio estático; Functions solo si se justifica |

### 26.2 Dependencias opcionales sujetas a prototipo

- **GSAP + ScrollTrigger:** solo si Motion no resuelve una secuencia de timeline compleja. No instalar ambos motores para hacer lo mismo.
- **Lenis:** no recomendado por defecto. El scroll nativo debe seguir siendo la base; si se evalúa, probar teclado, touch, reduced motion, navegación ancla y rendimiento.
- **Three.js / React Three Fiber:** únicamente para una pieza 3D de identidad con propósito, fallback estático, carga diferida y presupuesto de GPU. No para convertir la home en una demo WebGL.
- **Rive/Lottie:** para microilustraciones o identidad animada específica; preferir SVG/CSS si alcanza.
- **View Transitions API:** para transiciones entre páginas donde el soporte real de navegadores sea adecuado; siempre con fallback.

La regla es progressive enhancement: contenido y navegación funcionan sin JavaScript; los efectos enriquecen, no sostienen la estructura.

### 26.3 Estructura de proyecto propuesta

```text
isfdyt24/
├── public/
│   ├── fonts/
│   ├── icons/
│   ├── documents/
│   └── media/
├── src/
│   ├── assets/
│   │   ├── images/
│   │   └── graphics/
│   ├── components/
│   │   ├── layout/        # Header, Footer, Container, Breadcrumbs
│   │   ├── navigation/    # DesktopNav, MobileMenu
│   │   ├── motion/        # Reveal, PageTransition, ScrollProgress
│   │   ├── ui/            # Button, Badge, Accordion, Tabs
│   │   ├── cards/         # CareerCard, NewsCard, ResourceCard
│   │   └── sections/      # Hero, CareerGrid, Timeline, Gallery
│   ├── content/
│   │   ├── careers/
│   │   ├── news/
│   │   ├── documents/
│   │   └── pages/
│   ├── data/              # contacts, schedules, enrollment config
│   ├── layouts/
│   ├── pages/
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── reset.css
│   │   ├── typography.css
│   │   ├── global.css
│   │   └── utilities.css
│   └── utils/
├── tests/
├── astro.config.mjs
├── tsconfig.json
├── package.json
└── README.md
```

### 26.4 Reglas de ingeniería

- TypeScript `strict: true`; evitar `any` salvo integración justificada.
- Componentes pequeños, con responsabilidad única y props tipadas.
- No convertir cada sección estática en una isla React: HTML Astro primero.
- Datos de contacto, inscripción, horarios y enlaces en un único módulo validado, no duplicados en varios componentes.
- Usar Content Collections para contenido editorial con esquemas Zod.
- Evitar dependencias duplicadas y paquetes sin mantenimiento.
- No usar CDN de React para producción; dependencias versionadas y compiladas por Vite/Astro.
- No incluir claves, tokens ni secretos en el frontend.
- No introducir CMS hasta que haya una necesidad editorial real; evaluar Decap CMS/Keystatic u otro sistema solo si el instituto necesita editar sin Git.

### 26.5 Rutas y páginas

```text
/
/instituto/
/instituto/historia/
/instituto/autoridades/
/carreras/
/carreras/educacion-inicial/
/carreras/educacion-primaria/
/carreras/matematica/
/carreras/biologia/
/carreras/fisica/
/carreras/quimica/
/carreras/ingles/
/ingresantes/
/estudiantes/
/estudiantes/tramites/
/biblioteca/
/novedades/
/novedades/[slug]/
/contacto/
```

Las rutas de carreras se publican solo después de confirmar nombres oficiales y planes vigentes. La ruta de Análisis de Sistemas queda bloqueada hasta validación.

## 27. Rendimiento: presupuestos técnicos

Los objetivos de Core Web Vitals ya indicados se convierten en presupuestos verificables:

- LCP de campo: objetivo ≤ 2,5 s en percentil 75.
- INP: objetivo ≤ 200 ms.
- CLS: objetivo ≤ 0,1.
- JavaScript inicial comprimido en home: objetivo orientativo ≤ 150 KB, idealmente menos; justificar cada excepción.
- CSS inicial comprimido: objetivo orientativo ≤ 80 KB.
- Fuentes: máximo 2 familias y 4 archivos/pesos críticos; subset Latin.
- Imágenes: hero optimizado según viewport, sin cargar variantes desktop enormes en móvil.
- No cargar Three.js, GSAP, galerías ni reproductores hasta que la sección correspondiente lo necesite.
- Evitar layout shifts reservando dimensiones de imagen, video, embeds y banners.
- Lazy-load para contenido fuera de viewport; no lazy-load de la imagen LCP.
- Medir con Lighthouse en móvil y desktop, throttling documentado y build de producción.

Estos son presupuestos de proyecto, no garantías anticipadas. Deben medirse en un despliegue real.

## 28. Responsive y comportamiento por breakpoint

No reducir el desktop proporcionalmente. Definir composiciones distintas:

- **Wide desktop (≥1440 px):** retícula completa, hero editorial amplio, composición asimétrica y fotografía a sangre.
- **Desktop (1024–1439 px):** conservar jerarquía, reducir columnas y controlar longitud de titulares.
- **Tablet (768–1023 px):** pasar a 8 columnas, reducir efectos de parallax y reorganizar galerías.
- **Mobile (≤767 px):** 4 columnas, menú overlay, hero con encuadre alternativo, titulares compactos, CTAs táctiles y orden lineal.

Validar al menos 360, 390, 430, 768, 1024, 1366 y 1440 px, además de zoom al 200%. Los breakpoints finales se derivan del contenido, no solo de dispositivos comerciales.

## 29. Accesibilidad y robustez de la experiencia

Objetivo: WCAG 2.2 AA.

- HTML semántico, landmarks y orden de encabezados.
- Skip link visible al enfocar.
- Foco visible, no eliminado por CSS.
- Navegación completa por teclado.
- Menús y diálogos con foco gestionado correctamente.
- Contraste validado en texto, controles y estados.
- Objetivos táctiles de al menos 24×24 CSS px según WCAG 2.2 AA (preferible 44×44 para controles principales).
- Texto alternativo contextual; imágenes decorativas con alt vacío.
- Subtítulos/transcripciones para video con contenido hablado.
- No comunicar estados solo mediante color.
- Formularios con labels, errores asociados y mensajes claros.
- Zoom/reflow sin scroll horizontal a 320 CSS px salvo contenido esencial excepcional.
- Pruebas con teclado, VoiceOver/NVDA cuando sea posible y axe.

## 30. SEO, metadata y compartibilidad

- Metadata por ruta y Open Graph específico.
- Sitemap XML y `robots.txt`.
- Canonical absoluto.
- Datos estructurados `EducationalOrganization` o `Organization` solo con propiedades verificadas.
- `BreadcrumbList` en páginas internas.
- URLs cortas, estables y en español.
- Imágenes sociales optimizadas por sección.
- Enlaces internos desde carreras a inscripción, planes y contacto.
- No indexar páginas de preview, borradores o contenido de prueba.
- Redirecciones 301 desde rutas antiguas cuando se conozcan y se controle el dominio.

## 31. Contenido dinámico y mantenimiento

La sensación de sitio vivo debe provenir de contenido y actividad real, no de widgets que se mueven sin razón.

- Noticias con fecha, categoría, imagen, resumen, fuente y estado de publicación.
- Avisos prioritarios con fecha de inicio y fin para evitar banners vencidos.
- Carreras con datos estructurados y fecha de validación.
- Inscripción con un único objeto de configuración que controle fechas, horarios, documentos y avisos.
- Recursos descargables con nombre, tipo, fecha y versión.
- Ocultar automáticamente contenido vencido solo cuando las reglas estén definidas y probadas.
- Cada dato operativo debe registrar `lastVerified` o equivalente.
- Un documento de mantenimiento debe explicar cómo actualizar noticias, fechas, carreras, documentos y contactos.

## 32. Pruebas y definición de “terminado”

### Pruebas funcionales
- Menú desktop/móvil, filtros, búsqueda, checklist, FAQ, galería, enlaces, descargas, mapa, redes y CTAs.
- Navegación con teclado y Escape.
- Carga directa de cada URL y refresh en rutas internas.
- Estados vacíos, errores, contenido largo y ausencia de imágenes.
- Validación de links rotos y documentos PDF.

### Pruebas visuales
- Capturas de referencia en los breakpoints indicados.
- Revisión de alineación, ritmo vertical, contraste, crop de fotos y jerarquía.
- Comparación visual entre desktop/tablet/móvil.
- Revisión de reduced motion.
- Revisar que el hero no tape el escudo ni el mensaje.

### Pruebas técnicas
- `npm run check` / chequeo Astro y TypeScript.
- `npm run build` sin errores ni warnings críticos.
- Vitest para utilidades y componentes con lógica.
- Playwright para flujos prioritarios.
- Lighthouse y axe sobre build desplegado.
- Chrome, Edge y Firefox; Safari si el entorno lo permite.

### Criterio de aceptación visual
No alcanza con que “se vea moderno”. El diseño debe cumplir:
1. Identidad reconocible y coherente.
2. Jerarquía tipográfica intencional.
3. Ritmo entre escenas y pausas.
4. Fotografía real bien dirigida y recortada.
5. Transiciones consistentes, rápidas y accesibles.
6. Composiciones distintas para desktop y móvil.
7. Interacciones con propósito y feedback.
8. Páginas interiores con el mismo nivel de detalle que la home.
9. Sin componentes genéricos repetidos en toda la experiencia.
10. Sin efectos visuales que comprometan lectura, accesibilidad o rendimiento.

## 33. Entregables de diseño antes del desarrollo integral

La fase de diseño debe producir entregables verificables, no saltar directamente de esta documentación al código:

1. **Moodboard curado:** referencias de fotografía, tipografía, composición, motion y color.
2. **Design tokens:** paleta final, tipografía, espaciado, radios, sombras, bordes y motion.
3. **Wireframes:** Inicio, Carreras, ficha de Carrera, Ingresantes y Novedad.
4. **Prototipo high-fidelity:** home desktop y móvil; una página interior desktop y móvil.
5. **Motion board:** secuencia del hero, reveal de secciones, menú, tarjetas, galería y transición de páginas.
6. **Inventario de componentes:** variantes, estados, tamaños, responsive y accesibilidad.
7. **Asset board:** escudo, fotografía, iconos, ilustraciones, fuentes y permisos.
8. **Especificación técnica final:** decisiones de dependencias, arquitectura y presupuestos.

La implementación completa se inicia después de validar el prototipo visual, pero se puede desarrollar un prototipo navegable de alta fidelidad para evaluar la dirección antes de completar todas las páginas.

## 34. Decisiones creativas y técnicas que quedan fijadas

| Área | Decisión de proyecto |
|---|---|
| Experiencia | Sitio institucional concebido como experiencia editorial interactiva, no plantilla |
| Concepto | “Conocimiento en movimiento” |
| Dirección de arte | Cinematográfica, editorial, humana y académica |
| Referencia de interacción | Lando Norris como benchmark de energía y narrativa, sin copiar identidad deportiva |
| Paleta | Azul institucional refinado; tokens provisorios hasta recibir escudo |
| Tipografía | Display + sans UI, máximo dos familias |
| Layout | Retícula 12/8/4, composición asimétrica controlada |
| Motion | Motion + CSS, con GSAP opcional solo si se justifica |
| 3D | No por defecto; Three.js solo con propósito, fallback y presupuesto |
| Framework | Astro + React + TypeScript |
| Contenido | Content Collections + Markdown/MDX + Zod |
| Tests | Vitest + Playwright + axe + Lighthouse |
| Hosting | Cloudflare Pages |
| Principio técnico | Progressive enhancement; el contenido funciona sin JavaScript |
| Diseño previo | Moodboard, tokens, wireframes, prototipo high-fidelity y motion board |

---

**Estado de la versión 0.2:** investigación institucional + dirección creativa + sistema visual preliminar + storyboard + motion design + arquitectura técnica + criterios de calidad. Los tokens cromáticos y las decisiones de fotografía siguen sujetos a recibir el escudo y material institucional original. Este documento es la especificación de diseño/ingeniería para construir una experiencia visual; no es una afirmación de que el sitio ya esté implementado ni desplegado.
