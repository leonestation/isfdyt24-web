// Navegación por públicos (patrón CBC: se navega por quién sos, no por
// el organigrama). Los grupos se despliegan al hover en escritorio y se
// listan agrupados en el menú móvil.
export interface NavLink {
  label: string;
  href: string;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export const navGroups: NavGroup[] = [
  {
    label: 'Ingresantes',
    links: [
      { label: 'Inscripción 2027', href: '/ingresantes/' },
      { label: 'Carreras', href: '/carreras/' },
      { label: 'Calendario académico', href: '/calendario/' },
      { label: 'Preguntas frecuentes', href: '/ingresantes/#faq' },
    ],
  },
  {
    label: 'Estudiantes',
    links: [
      { label: 'S.A.D.I.S. y trámites', href: '/estudiantes/' },
      { label: 'Campus Virtual', href: '/estudiantes/#campus-virtual' },
      { label: 'Mesas de examen', href: '/estudiantes/#mesas' },
      { label: 'Biblioteca', href: '/biblioteca/' },
      { label: 'Calendario académico', href: '/calendario/' },
      { label: 'Novedades', href: '/novedades/' },
    ],
  },
  {
    label: 'Docentes',
    links: [
      { label: 'Declaración Jurada de horarios', href: '/estudiantes/#docentes' },
      { label: 'S.A.D.I.S. (carga de notas)', href: '/estudiantes/#sadis' },
      { label: 'Biblioteca', href: '/biblioteca/' },
      { label: 'Novedades', href: '/novedades/' },
    ],
  },
  {
    label: 'Institucional',
    links: [
      { label: 'El instituto', href: '/instituto/' },
      { label: 'Contacto y cómo llegar', href: '/contacto/' },
      { label: 'Novedades', href: '/novedades/' },
    ],
  },
];

// Lista plana para el menú móvil (sin desplegables anidados).
export const navigation = [
  { label: 'El instituto', href: '/instituto/' },
  { label: 'Carreras', href: '/carreras/' },
  { label: 'Ingresantes', href: '/ingresantes/' },
  { label: 'Estudiantes', href: '/estudiantes/' },
  { label: 'Biblioteca', href: '/biblioteca/' },
  { label: 'Calendario', href: '/calendario/' },
  { label: 'Novedades', href: '/novedades/' },
];
