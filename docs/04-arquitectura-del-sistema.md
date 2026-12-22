# Arquitectura del sistema — ISFDyT N.º 24

**Versión:** 0.3.1 · **Estado:** base de implementación

## 1. Arquitectura lógica

```text
Visitante
  └── Cloudflare Pages (hosting estático)
       └── Astro (generación estática)
            ├── Layout global / SEO / navegación
            ├── Páginas por ruta
            ├── Componentes de presentación
            ├── Datos tipados (TypeScript)
            ├── Contenido editorial (Markdown/MDX, fase siguiente)
            └── CSS + JS progresivo
```

No se incorpora backend porque el sitio es principalmente informativo. Las consultas administrativas se derivan a canales institucionales. No se reciben DNI, certificados ni documentación sensible.

## 2. Estructura física

```text
ISFDyT24-web/
├── docs/
│   ├── 01-manual-identidad-direccion-visual-v0.3.md
│   ├── 02-especificacion-tecnica-v0.2.md
│   ├── 03-brief-diseno-desarrollo-v0.3.md
│   └── 04-arquitectura-del-sistema.md
├── public/
│   ├── assets/
│   │   ├── brand/       # Escudo y logotipo originales
│   │   └── images/      # Fotografía autorizada y optimizada
│   └── scripts/site.js
├── src/
│   ├── components/      # UI reutilizable
│   ├── data/            # Datos institucionales centralizados
│   ├── layouts/         # Shell, metadata y navegación
│   ├── pages/           # Rutas estáticas
│   ├── scripts/         # Interacciones progresivas
│   └── styles/          # Tokens, base, componentes
├── tests/               # Pruebas e2e a incorporar
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

## 3. Rutas

| Ruta | Propósito | Estado del código |
|---|---|---|
| `/` | Portada editorial | Implementada |
| `/instituto/` | Identidad, historia y ubicación | Implementada |
| `/carreras/` | Oferta académica | Implementada |
| `/carreras/[slug]/` | Ficha de carrera | Implementada para 7 profesorados |
| `/ingresantes/` | Información y pasos de ingreso | Implementada, deriva a fuente oficial |
| `/estudiantes/` | Accesos y trámites | Implementada |
| `/biblioteca/` | Servicios y catálogo | Implementada |
| `/novedades/` | Feed institucional | Implementada como acceso a fuente oficial; integración editorial pendiente |
| `/contacto/` | Canales y ubicación | Implementada con derivación a contacto oficial |

## 4. Flujo de datos

- `src/data/institution.ts`: datos estructurales y fuentes oficiales.
- `src/data/careers.ts`: oferta académica que figura en la página oficial de planes.
- `src/data/navigation.ts`: enlaces principales.
- Fechas, turnos, cuotas y requisitos no deben duplicarse en componentes; crear un módulo `src/data/enrollment.ts` cuando se valide el aviso vigente.
- Novedades se incorporarán como colección editorial con fecha, slug, fuente y crédito de imagen cuando se defina el responsable de actualización.

## 5. Componentes y responsabilidades

| Componente | Responsabilidad |
|---|---|
| `SiteLayout` | HTML base, metadata, header, footer, accesibilidad global |
| `PageHero` | Hero de páginas interiores |
| `AnnouncementBar` | Aviso crítico (pendiente de contenido editable) |
| `SiteHeader` | Marca, navegación, menú móvil |
| `HeroEditorial` | Portada narrativa |
| `CareerList` | Listado de carreras desde datos |
| `EnrollmentPanel` | CTA de ingreso con datos centralizados |
| `SiteFooter` | Contacto, redes y navegación secundaria |

En esta primera iteración, varios componentes se mantienen inline para evitar abstracciones prematuras; se extraerán cuando haya variantes reales compartidas.

## 6. Interacción y accesibilidad

- Menú móvil controlado con `aria-expanded`, cierre por Escape y retorno de foco.
- Header sticky con transición de sombra sin cambiar dimensiones.
- `prefers-reduced-motion` reduce animaciones y scroll suave.
- Navegación usable con teclado, enlaces semánticos y skip link.
- No hay controles decorativos sin acción.
- Pendiente: automatizar axe y pruebas E2E del menú y rutas críticas.

## 7. Decisiones tecnológicas

- Astro estático: HTML por defecto, poco JavaScript, despliegue económico y simple.
- TypeScript: datos institucionales tipados y mantenibles.
- CSS propio: control preciso de dirección de arte, sin dependencia de un kit visual genérico.
- JavaScript vanilla: interacciones sencillas sin cargar React por defecto.
- Cloudflare Pages: hosting estático previsto; no configurado ni publicado todavía.
- React/Motion: se sumarán solo si una interacción compleja lo justifica y supera revisión de rendimiento.

## 8. Decisiones pendientes antes de producción

1. Extraer el escudo y logotipo original desde el AIC institucional en calidad suficiente o recibir los archivos maestros del instituto.
2. Inspeccionar y verificar la tipografía CSS del sitio vigente; la familia del logotipo no está identificada.
3. Recibir fotografías propias con autorización de uso y derechos de imagen.
4. Confirmar el dominio final y acceso a DNS/hosting.
5. Validar teléfonos, correos, horarios y calendario de ingreso con Secretaría.
6. Confirmar responsable y mecanismo de actualización de novedades y documentos.
7. Añadir pruebas automatizadas, Lighthouse y axe.

## 9. Estado de calidad

Esta entrega es una base de proyecto y un primer desarrollo navegable en código. No se declara build de Astro, test de navegador ni despliegue exitoso porque no se instalaron dependencias ni se ejecutó el compilador en este entorno. El siguiente control es instalar dependencias en un entorno con acceso a npm, ejecutar `astro check` y `astro build`, corregir errores y hacer QA visual en desktop y móvil.
