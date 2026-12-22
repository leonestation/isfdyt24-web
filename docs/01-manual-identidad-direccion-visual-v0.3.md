# ISFDyT N.º 24 — Manual de identidad visual y dirección de arte

**Proyecto:** rediseño integral del sitio institucional  
**Versión:** 0.3 — noviembre de 2026  
**Estado:** documento rector para diseño y desarrollo  
**Institución:** Instituto Superior de Formación Docente y Técnica N.º 24 «Dr. Bernardo Houssay» — Bernal, Quilmes, Buenos Aires.

---

## 1. Objetivo

Establecer una dirección visual verificable para el nuevo sitio. La web debe sentirse contemporánea, editorial, dinámica y cuidadosamente diseñada, pero seguir siendo inequívocamente el sitio de una institución pública de educación superior. La identidad no se inventa: se toma del material institucional publicado y se traduce a un sistema digital consistente.

Este manual separa tres niveles de certeza:

- **Confirmado:** visible en documentos o canales oficiales.
- **Inferido:** lectura visual razonable del material publicado, pendiente de disponer del archivo maestro.
- **Provisional:** decisión de diseño para el prototipo; no debe presentarse como especificación oficial de la institución.

## 2. Fuente primaria del escudo y logotipo

La fuente visual más clara localizada es la portada del **Acuerdo Institucional de Convivencia (AIC), edición 2024**, publicado en el dominio oficial del instituto:

`https://isfdyt24-bue.infd.edu.ar/sitio/wp-content/uploads/2025/03/AIC-INSTITUCIONAL.pdf`

La primera página muestra el conjunto de identidad institucional. La composición contiene:

1. Un sello circular azul y blanco a la izquierda.
2. Una denominación institucional tipográfica a la derecha.
3. Un fondo celeste de geometría orgánica, con trazos azules gruesos en las esquinas.

El sello circular contiene:

- Anillo exterior blanco con filete azul.
- Texto perimetral: «Instituto Superior de Formación Docente y Técnica».
- Centro azul con «ISFDyT» en la parte superior.
- Número «24» blanco de gran tamaño como elemento dominante.
- Nombre «Bernardo Houssay» debajo del número.
- Leyenda inferior exterior «Bernal • BA».

El bloque denominativo contiguo presenta el nombre en líneas centradas:

- INSTITUTO SUPERIOR
- DE
- FORMACIÓN DOCENTE
- Y
- TÉCNICA N.º 24
- «Dr. Bernardo Houssay»
- Quilmes - Bernal

**Regla inviolable:** el sello y el bloque denominativo son activos institucionales. No reconstruirlos con texto HTML, no sustituir el número 24 por una fuente parecida, no redibujar las curvas, no recolorear, no deformar y no recortar el anillo. En el sitio se debe usar el archivo original limpio cuando pueda extraerse de un soporte institucional con calidad suficiente. Hasta entonces, la portada escaneada es evidencia de referencia, no un recurso listo para producción.

## 3. Estado de los activos de identidad

| Activo | Estado | Uso permitido en el desarrollo |
|---|---|---|
| Escudo circular | Identificado en AIC 2024; falta original vectorial/PNG limpio | Referencia visual; placeholder neutral en código hasta conseguir extracción limpia |
| Logotipo tipográfico completo | Identificado en AIC 2024; aparece junto al sello | No reconstruir como logo con texto vivo |
| Fondo gráfico de portada AIC | Identificado; parece una composición de documento | Inspiración secundaria, no copiar como fondo principal del sitio |
| Paleta azul/celeste | Confirmada cualitativamente | Valores digitales iniciales provisionales |
| Tipografía exacta del logotipo | No identificada documentalmente | No atribuir nombres de fuentes sin archivo o evidencia técnica |
| Tipografía del sitio institucional actual | Pendiente de inspección del CSS/recursos | No asumir que coincide con el logotipo |

### 3.1 Reglas de uso del escudo

- Mantener una zona de protección mínima equivalente al 12% del diámetro del sello.
- No colocar sobre fondos con contraste insuficiente.
- Preferir versión original a color sobre blanco o azul muy oscuro uniforme, si la versión oficial conserva contraste.
- No aplicar sombra, bisel, glow, blur ni animación de rotación.
- Se permite una entrada de opacidad/traslación muy sutil del bloque de marca, nunca animar las partes internas del emblema.
- En móvil, reducir el conjunto completo manteniendo legibilidad; si no entra, usar el sello oficial solo si se obtiene una versión institucional independiente.
- El texto alternativo debe identificarlo como «Escudo del Instituto Superior de Formación Docente y Técnica N.º 24 Bernardo Houssay».

## 4. Análisis tipográfico de la marca

### 4.1 Lo que se observa en la portada oficial

La denominación «INSTITUTO SUPERIOR / FORMACIÓN DOCENTE / TÉCNICA N.º 24» presenta rasgos de una serif de contraste marcado, con remates definidos y proporciones clásicas. La composición se comporta como una tipografía display institucional, en mayúsculas y centrada.

El sello usa un sistema mixto:

- «24»: sans serif pesada, compacta y de gran presencia.
- «ISFDyT» y «Bernardo Houssay»: sans serif de construcción simple.
- Texto circular exterior: sans serif pequeña, adaptada a la curvatura.

### 4.2 Qué no está demostrado

La portada escaneada no permite determinar de forma fiable el nombre de la familia tipográfica, el archivo de fuente, el peso exacto ni si las letras fueron convertidas a curvas o retocadas. La familia del logotipo no debe confundirse con la fuente del cuerpo de texto del PDF ni con la fuente CSS del portal actual.

Por lo tanto, **no se declara que el logotipo use Georgia, Times, Trajan, Cinzel, Montserrat, Arial ni ninguna otra familia concreta**. Esas serían conjeturas.

### 4.3 Sistema tipográfico propuesto para el sitio

El sitio necesita una tipografía de titulares con personalidad editorial y una sans serif funcional para interfaz y lectura. El sistema digital no tiene que imitar literalmente el logotipo.

| Rol | Familia propuesta | Uso | Estado |
|---|---|---|---|
| Display editorial | `DM Serif Display` | Titulares de campaña, frases institucionales y algunos títulos de sección | Provisional, sujeto a prueba visual |
| UI / texto | `Manrope` | Navegación, párrafos, botones, datos, etiquetas y formularios | Provisional, sujeto a prueba visual |
| Marca institucional | Archivo original del logo | Identidad del instituto | No reemplazar por fuente web |

Alternativas de prueba: `Newsreader` o `Instrument Serif` para display; `Inter` o `Plus Jakarta Sans` para UI. No cargar varias familias a la vez en producción. La selección final debe medirse con titulares reales en español, acentos, ñ, signos, números y tamaños móviles.

### 4.4 Escala tipográfica digital

- Hero display: `clamp(3.2rem, 8.5vw, 8.75rem)`, line-height 0.88–0.98.
- H1 interior: `clamp(2.8rem, 6vw, 6rem)`.
- H2: `clamp(2.2rem, 4vw, 4rem)`.
- H3: `clamp(1.4rem, 2.2vw, 2.1rem)`.
- Lead: `clamp(1.1rem, 1.6vw, 1.35rem)`.
- Body: 1rem–1.125rem; line-height 1.55–1.75.
- Microcopy: no bajar de 0.75rem salvo datos auxiliares no esenciales.

Evitar bloques largos en mayúsculas. Los títulos display pueden combinar serif y sans en una misma composición, pero no más de dos familias activas en la interfaz.

## 5. Paleta cromática

La documentación confirma una identidad basada en azules y blanco, pero el PDF disponible es un escaneo y no contiene valores Pantone, CMYK, RGB ni HEX oficiales. Los valores siguientes son **tokens de prototipo**, no colores oficiales certificados.

| Token | HEX de trabajo | Aplicación |
|---|---|---|
| `--brand-950` | `#071B31` | Fondos oscuros y navegación profunda |
| `--brand-900` | `#0A2B4C` | Azul institucional profundo |
| `--brand-800` | `#104B7A` | Paneles y elementos principales |
| `--brand-700` | `#1769A8` | Acciones, links y acentos |
| `--brand-500` | `#4B9AD2` | Detalles, líneas y estados activos |
| `--brand-200` | `#C6DDF1` | Fondos suaves |
| `--brand-100` | `#EAF3FA` | Superficies claras |
| `--paper` | `#F7F8F7` | Fondo editorial claro |
| `--ink` | `#101A24` | Texto principal |
| `--muted` | `#667482` | Texto secundario |

La web puede usar azul profundo con superficies marfil/blancas y celeste como contrapunto. No convertir todo en una pantalla azul saturada. Los estados de error, éxito y advertencia deben usar colores semánticos accesibles y no confundirse con la identidad institucional.

### 5.1 Contraste

Verificar contraste de todos los pares reales con WCAG 2.2 AA. No usar celeste claro para texto pequeño sobre blanco. El color nunca debe ser el único indicador de estado.

## 6. Dirección de arte: «Conocimiento en movimiento»

La experiencia combina tres capas:

- **Institución:** rigor, historia, identidad pública y presencia territorial.
- **Comunidad:** estudiantes, docentes, biblioteca, aulas, prácticas y proyectos.
- **Proyección:** formación, vocación, pensamiento crítico y futuro profesional.

La web debe sentirse como una publicación editorial contemporánea, no como un portal administrativo viejo ni como una landing comercial. La referencia de energía e interacción es el sitio de Lando Norris, pero no se copian sus recursos deportivos, colores, tipografía ni branding.

### 6.1 Principios visuales

1. Tipografía grande con jerarquía y ritmo.
2. Fotografía documental real como protagonista.
3. Composición asimétrica controlada, con retícula consistente.
4. Secciones con cambios de escala y color, no una sucesión de tarjetas idénticas.
5. Microinteracciones precisas y transiciones que aportan orientación.
6. Profundidad por capas, recortes, máscaras y movimiento parallax limitado.
7. Espacios vacíos intencionales y lectura cómoda.
8. Identidad azul visible pero no invasiva.

### 6.2 Evitar

- Plantilla de universidad genérica.
- Hero de stock con estudiantes desconocidos.
- Gradientes aleatorios y glassmorphism como decoración dominante.
- Tarjetas repetidas para absolutamente todo.
- Scroll hijacking o scroll suave que perjudique accesibilidad.
- Carruseles automáticos.
- Animaciones que bloqueen el contenido.
- Imágenes generadas que se presenten como fotos reales del instituto.
- Escudo reconstruido o tipografía institucional inventada.

## 7. Dirección fotográfica y audiovisual

La fotografía debe representar el edificio, aulas, biblioteca, estudiantes, docentes, prácticas y vida académica reales. La prioridad es material publicado por el propio instituto con permiso y material nuevo autorizado.

**Protocolo de publicación:** verificar origen, fecha, permiso/consentimiento, créditos, derechos de imagen y cualquier restricción expresada por las personas retratadas. El AIC institucional incluye un procedimiento para restringir la difusión de imágenes o voces cuando una persona expresa su no conformidad. El equipo de contenido debe respetar ese procedimiento.

No usar fotos de prensa de terceros como si fueran material propio ni copiarlas al repositorio sin licencia. Pueden orientar la búsqueda de material y la composición, pero el sitio publicado necesita autorización.

### 7.1 Tratamiento

- Fotografía documental, natural y cálida.
- Encuadres amplios de espacios para hero y secciones editoriales.
- Detalles de manos, libros, pizarrones y prácticas para ritmo narrativo.
- Corrección cromática sobria; conservar tonos de piel naturales.
- Formatos AVIF/WebP, `srcset`, dimensiones explícitas y lazy loading fuera del primer viewport.

## 8. Composición de portada: storyboard obligatorio

### Escena 01 — Barra de información
Franja compacta con estado/aviso relevante, fecha y enlaces útiles. No debe parecer un ticker publicitario.

### Escena 02 — Navegación
Header con marca oficial, navegación clara y acceso destacado a Ingresantes. Al hacer scroll puede reducir altura y ganar fondo sólido sin saltos de layout.

### Escena 03 — Hero
Pantalla editorial de alto impacto. Titular principal: «Formar. Pensar. Transformar.» como propuesta de campaña, acompañado de una bajada institucional verificable. Imagen real autorizada del edificio/comunidad. CTA principal a carreras o inscripción y CTA secundario a conocer el instituto.

### Escena 04 — Accesos inmediatos
Carreras, inscripción, estudiantes, biblioteca y contacto en una banda horizontal/retícula editorial. Debe ser utilizable y visible sin recorrer toda la página.

### Escena 05 — Oferta académica
Bloque con tipografía de gran escala, siete profesorados publicados en el plan vigente, agrupados con jerarquía clara. Análisis de Sistemas no se muestra como ingreso 2027 hasta confirmación documental específica.

### Escena 06 — El instituto en primera persona
Fotografía real y texto breve sobre la institución, su identidad pública y su comunidad. Evitar claims de marketing sin fuente.

### Escena 07 — Vida académica
Composición modular de proyectos, prácticas, articulaciones y actividades con fechas y enlaces de origen.

### Escena 08 — Historia
Línea temporal editorial desde 1968, con hechos documentados y fechas contextualizadas. No inventar hitos.

### Escena 09 — Biblioteca
Bloque de alto contraste con servicios y acceso a catálogo/contacto.

### Escena 10 — Novedades
Noticias reales, fechas visibles, imágenes autorizadas y enlaces a la publicación original.

### Escena 11 — CTA de ingresantes
Bloque de inscripción 2027, fechas y horarios oficiales, con checklist y documentos descargables vigentes.

### Escena 12 — Footer
Dirección, teléfonos diferenciados, correos, horarios, redes, mapa y navegación secundaria. Los datos contradictorios deben mostrarse solo después de validar el canal correcto; mientras tanto, se enlaza a la página oficial de contacto.

## 9. Motion design

La animación debe comunicar jerarquía y continuidad. No es una exhibición técnica.

| Elemento | Comportamiento | Duración objetivo |
|---|---|---:|
| Hero title | Reveal por líneas con máscara y desplazamiento corto | 650–900 ms |
| Hero media | Opacity + scale 1.04 → 1 | 800–1200 ms |
| Header | Cambio de altura/fondo al scroll | 220–320 ms |
| Secciones | Fade + translate 18–28 px al entrar | 450–700 ms |
| Cards/enlaces | Hover con desplazamiento 2–4 px y cambio de subrayado | 160–240 ms |
| Menú móvil | Panel con clip/translate y foco gestionado | 250–350 ms |
| Indicadores | Línea de progreso o estado de sección | Continuo, no intrusivo |

Respetar `prefers-reduced-motion`. No animar texto de forma que impida leerlo. La navegación y contenido deben funcionar con JavaScript deshabilitado siempre que sea posible. No usar GSAP/Three.js salvo que el prototipo demuestre un beneficio concreto y se mantenga dentro del presupuesto de rendimiento.

## 10. Diseño responsive

- **Wide desktop:** 1440 px en adelante; composición editorial amplia, max-width 1440–1600 px.
- **Desktop:** 1024–1439 px; retícula de 12 columnas.
- **Tablet:** 768–1023 px; retícula de 8 columnas y reducción de capas.
- **Mobile:** 360–767 px; retícula de 4 columnas, orden de lectura lineal, controles táctiles y tipografía fluida.

El móvil no debe ser una versión encogida del desktop. Reordenar imágenes, títulos, CTA, navegación y accesos. El menú debe funcionar con teclado, lectores de pantalla y touch.

## 11. Reglas de implementación

- Astro como base estática, React solo para islas interactivas necesarias.
- TypeScript estricto.
- Motion/CSS para animaciones moderadas.
- CSS variables para tokens; evitar valores sueltos repetidos.
- Contenido en Markdown/MDX y datos tipados/validados.
- Imágenes procesadas y servidas en tamaños adecuados.
- Componentes semánticos y accesibles.
- Sin formularios que recolecten DNI ni documentación sensible.
- No incorporar analítica invasiva por defecto.
- Evitar dependencias grandes para comportamientos simples.

### 11.1 Presupuesto de rendimiento

- LCP objetivo ≤ 2,5 s.
- INP objetivo ≤ 200 ms.
- CLS objetivo ≤ 0,1.
- Evitar video autoplay pesado; hero video solo si existe versión poster, compresión y fallback.
- JavaScript inicial mínimo; priorizar HTML/CSS.
- Fuentes WOFF2 locales o proveedor confiable, `font-display: swap`, subset Latin si corresponde.

## 12. Contenido y datos: fuentes que prevalecen

| Contenido | Fuente primaria |
|---|---|
| Identidad visual | AIC institucional 2024 (PDF oficial) |
| Datos institucionales | https://isfdyt24-bue.infd.edu.ar/sitio/datos-institucionales/ |
| Contacto | https://isfdyt24-bue.infd.edu.ar/sitio/contacto/ |
| Oferta y planes | https://isfdyt24-bue.infd.edu.ar/sitio/plan-de-estudios/ y página de profesorados |
| Inscripción 2027 | https://isfdyt24-bue.infd.edu.ar/sitio/inscripcion-a-ingresantes-a-carreras/ |
| Biblioteca | https://isfdyt24-bue.infd.edu.ar/sitio/servicios/ |
| Autoridades | https://isfdyt24-bue.infd.edu.ar/sitio/autoridades/ |
| Novedades | Sección oficial de noticias y comunicados |

La portada oficial actual muestra información vigente y enlaces útiles, pero no es por sí misma una guía de diseño. La web nueva debe ordenar y mejorar el acceso sin borrar la procedencia institucional de cada dato.

## 13. Datos que requieren control editorial antes de publicar

- Teléfono de Secretaría: la página de contacto publica 11-4696-8765; otros sectores publican 4388-0864 como teléfono de Preceptoría/institucional. No mezclarlos.
- Correo institucional: la página de contacto publica isfdyt24quilmes@abc.gob.ar; el pie y otras páginas todavía muestran isfd24@yahoo.com. Priorizar el canal específico y no replicar el correo antiguo como único contacto.
- Oferta de Análisis de Sistemas: aparece en referencias de autoridades, pero no en la lista de profesorados publicada en el plan de estudios. No anunciar inscripción 2027 sin confirmación oficial.
- Cuota de cooperadora, fechas y horarios: cargar desde la página de inscripción 2027 y mantenerlos centralizados para evitar contradicciones.

## 14. Criterios de aprobación visual y técnica

El diseño no se considera listo hasta cumplir todos estos puntos:

- [ ] Escudo oficial limpio y legible, sin alteraciones.
- [ ] Logotipo tipográfico institucional tratado como activo gráfico, no recreado.
- [ ] Sistema tipográfico de interfaz definido y probado en español.
- [ ] Paleta con contraste AA y tokens centralizados.
- [ ] Portada con composición editorial propia y narrativa completa.
- [ ] Experiencia móvil diseñada de forma específica.
- [ ] Menú, filtros, galerías y acordeones operables con teclado.
- [ ] Motion reducido y respetuoso de preferencias del usuario.
- [ ] Imágenes con permiso, fuente y texto alternativo.
- [ ] Ningún dato institucional dudoso presentado como confirmado.
- [ ] Build de producción correcto.
- [ ] Pruebas de navegador real y tamaños móviles.
- [ ] Auditoría Lighthouse y axe.
- [ ] No hay botones inertes ni enlaces rotos.

## 15. Registro de fuentes

1. **AIC institucional 2024 (PDF oficial):** https://isfdyt24-bue.infd.edu.ar/sitio/wp-content/uploads/2025/03/AIC-INSTITUCIONAL.pdf — evidencia principal del sello y logotipo; contiene además reglas institucionales sobre publicación de imágenes y voces.
2. **Sitio oficial:** https://isfdyt24-bue.infd.edu.ar/sitio/ — portada y novedades vigentes.
3. **Datos institucionales:** https://isfdyt24-bue.infd.edu.ar/sitio/datos-institucionales/ — domicilio, horarios y datos generales.
4. **Contacto:** https://isfdyt24-bue.infd.edu.ar/sitio/contacto/ — diferenciación de teléfonos y correos.
5. **Inscripción 2027:** https://isfdyt24-bue.infd.edu.ar/sitio/inscripcion-a-ingresantes-a-carreras/ — fecha de inicio, turnos y documentación.
6. **Plan de estudios:** https://isfdyt24-bue.infd.edu.ar/sitio/plan-de-estudios/ — profesorados publicados.
7. **Autoridades:** https://isfdyt24-bue.infd.edu.ar/sitio/autoridades/ — cargos institucionales y mención de Análisis de Sistemas en jefatura de área.

---

**Conclusión:** el escudo y la composición del logotipo están identificados en una fuente primaria oficial. La tipografía exacta del logotipo no está identificada y no se inventa. La nueva web debe preservar la marca original como activo gráfico, construir alrededor de ella un sistema editorial moderno y reservar los recursos más expresivos para fotografía, composición, jerarquía tipográfica digital y motion design.
