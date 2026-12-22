# ISFDyT N.º 24 — Brief de diseño y desarrollo

**Versión:** 0.3 — noviembre de 2026  
**Documento de ejecución:** subordinado al Manual de identidad y dirección visual v0.3 y a la especificación técnica v0.2.

## 1. Objetivo de producto

Construir un sitio institucional multipágina, accesible, rápido y visualmente distintivo para el Instituto Superior de Formación Docente y Técnica N.º 24 «Dr. Bernardo Houssay». La portada debe comunicar identidad, comunidad, oferta académica y accesos prácticos en una experiencia editorial interactiva de alto nivel.

## 2. Principio de producto

No construir «una página con secciones». Construir un sistema de comunicación institucional: portada narrativa, páginas de contenido útiles, navegación consistente, contenido actualizable y componentes con comportamiento real.

## 3. Públicos y tareas principales

1. Aspirante: entender qué carreras existen, cómo inscribirse, cuándo y qué documentación llevar.
2. Estudiante: acceder a campus, mesas, constancias, normativa, biblioteca y horarios.
3. Docente: consultar documentación, novedades y canales institucionales.
4. Comunidad: conocer la institución, su historia, actividades, ubicación y contacto.

## 4. Arquitectura de información

- `/` Inicio
- `/instituto/` Identidad, historia, autoridades, ubicación
- `/carreras/` Oferta académica
- `/carreras/[slug]/` Ficha de cada carrera
- `/ingresantes/` Inscripción, requisitos, turnos, preguntas frecuentes
- `/estudiantes/` Accesos y trámites
- `/biblioteca/` Servicios, catálogo y contacto
- `/novedades/` Publicaciones institucionales
- `/novedades/[slug]/` Nota individual
- `/contacto/` Canales, horarios, mapa y redes

## 5. Portada: módulos y objetivo

| Módulo | Objetivo | Comportamiento |
|---|---|---|
| Aviso institucional | Priorizar una novedad crítica | Descartable solo si no es esencial; enlace claro |
| Header | Orientar | Sticky compacto, menú desplegable accesible |
| Hero | Presentar identidad y propuesta | Reveal moderado, CTAs funcionales |
| Accesos rápidos | Reducir fricción | Navegación directa |
| Carreras | Presentar oferta | Cards editoriales, filtros en página de carreras |
| Comunidad | Humanizar | Fotografía autorizada y texto breve |
| Proyectos | Mostrar actividad real | Links a fuentes, fecha y créditos |
| Historia | Dar contexto | Timeline vertical/horizontal adaptable |
| Biblioteca | Exponer servicio | CTA a catálogo y contacto |
| Novedades | Mantener actualidad | Datos reales, sin inventar noticias |
| Ingresantes | Convertir intención en acción | Checklist y fechas centralizadas |
| Footer | Resolver tareas | Datos verificados, mapa y enlaces |

## 6. Reglas de contenido

- No inventar testimonios, estadísticas, noticias, carreras, fechas ni instalaciones.
- No publicar Análisis de Sistemas como oferta de ingreso 2027 hasta contar con confirmación oficial.
- No consolidar teléfonos/correos contradictorios en un solo dato genérico.
- Fechas, turnos, cuota y requisitos se almacenan en un único archivo de datos y se reutilizan.
- Cada noticia mantiene fecha, autoría/fuente, imagen y enlace original.
- Toda imagen de personas debe respetar consentimiento y política institucional.

## 7. Sistema de componentes

### Estructura
- `SiteShell`
- `AnnouncementBar`
- `SiteHeader`
- `DesktopNavigation`
- `MobileNavigation`
- `HeroEditorial`
- `QuickAccessGrid`
- `SectionHeading`
- `CareerFeatureCard`
- `CareerList`
- `EditorialSplit`
- `ProjectFeature`
- `InstitutionTimeline`
- `LibraryFeature`
- `NewsGrid`
- `EnrollmentPanel`
- `SiteFooter`

### Comportamientos
- Menú con estado, foco atrapado cuando sea overlay, Escape para cerrar y retorno de foco.
- Header con cambio de estilo sin layout shift.
- Navegación interna con scroll y foco respetuoso.
- Acordeones con `<details>` o patrón ARIA probado.
- Filtros de carreras con estado URL cuando aporte valor.
- Galerías con lightbox accesible, Escape, flechas y swipe opcional.
- Formularios solo si son realmente necesarios; nunca recolectar documentación sensible.

## 8. Stack de implementación

- Astro + TypeScript estricto.
- React para islas interactivas puntuales.
- Motion para animación declarativa donde aporte valor; CSS para transiciones simples.
- Content Collections/MDX y Zod para contenido tipado.
- CSS Modules o CSS organizado por capas y tokens globales.
- Lucide para iconografía funcional, sin reemplazar el escudo.
- Cloudflare Pages como destino estático inicial.
- Vitest, Playwright, axe y Lighthouse CI para validación.

Dependencias opcionales: GSAP para secuencias complejas justificadas; Three.js solo si un prototipo demuestra una experiencia 3D útil y compatible con móvil/performance. No añadirlas por moda.

## 9. Diseño responsive

Desktop se diseña primero para resolver composición, pero mobile debe recibir layout y navegación propios. Breakpoints de referencia: 640, 768, 1024, 1280 y 1440 px. Probar 360×800, 390×844, 768×1024, 1366×768 y 1440×900.

## 10. Calidad y criterios de terminado

- Semántica HTML correcta y WCAG 2.2 AA como objetivo.
- Teclado completo y foco visible.
- `prefers-reduced-motion` respetado.
- Contraste validado.
- LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 como objetivos.
- Imágenes optimizadas, fuentes WOFF2 y JS mínimo.
- Pruebas automatizadas para navegación, filtros, menús y rutas críticas.
- Build de producción limpio.
- Revisión visual en navegador real y dispositivos simulados.
- Sin enlaces muertos, botones decorativos ni contenido ficticio.

## 11. Fases de ejecución

### Fase A — Documentación (en curso)
Manual de identidad, especificación visual, arquitectura de información, contenido y reglas técnicas.

### Fase B — Diseño de alta fidelidad
Composición desktop/mobile, componentes, tokens, prototipo navegable y motion board. El prototipo se valida visualmente antes de extender el desarrollo.

### Fase C — Desarrollo
Proyecto Astro limpio, sistema de componentes, páginas, contenido tipado, activos y comportamiento real.

### Fase D — QA
Pruebas funcionales, responsive, accesibilidad, rendimiento, enlaces y contenido.

### Fase E — Publicación
Preview deployment, revisión final y publicación cuando se disponga del acceso al hosting/dominio.

## 12. Restricciones

- No afirmar despliegue si no se ejecutó.
- No afirmar pruebas de navegador si solo se verificó sintaxis o build.
- No reutilizar el prototipo v0.1 como base por defecto.
- No sustituir activos oficiales por imitaciones.
- No cambiar la arquitectura por una tecnología de moda sin justificación.

**Entregable esperado:** sitio institucional completo, responsive, mantenible y verificable, con una portada de alto impacto y páginas internas coherentes.
