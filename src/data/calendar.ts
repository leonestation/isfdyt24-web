// Calendario académico — hitos reales verificados. Solo se publican fechas
// confirmadas por el instituto; lo que no tiene fecha publicada se marca
// explícitamente como "A confirmar" y no se le inventa una.
// La semilla vive en seed-content.json (única fuente: páginas estáticas
// y API del panel). El panel publica fechas sobre esa base.
import seed from './seed-content.json';

export interface Milestone {
  id: string;
  title: string;
  /** Fecha ISO de inicio; vacía cuando no hay fecha publicada. */
  start: string;
  /** Fecha ISO de fin (inclusiva); vacía para hitos de un solo día. */
  end: string;
  /** Fecha tal como se muestra en la tabla. */
  label: string;
  kind: 'inscripcion' | 'mesas' | 'receso' | 'informativa' | 'reapertura' | 'pendiente';
  note: string;
  /**
   * Hito de mes completo sin fechas concretas por día (ej.: mesas de
   * diciembre): se lista en la tabla de hitos pero NO pinta todos los
   * días del mes en la grilla del calendario.
   */
  monthWide?: boolean;
}

export const milestones: Milestone[] = seed.milestones as Milestone[];

/** Meses que cubre el calendario interactivo (año, mes 0-indexado).
    Se derivan de los hitos con fecha para que un instituto nuevo no
    toque código: desde el primer hito hasta dos meses después del último. */
const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const dated = milestones.filter((m) => m.start).map((m) => m.start).sort();
const first = dated[0] ?? '2026-11-01';
const lastEnd = milestones.filter((m) => m.end || m.start).map((m) => m.end || m.start).sort().pop() ?? first;
const startY = Number(first.slice(0, 4));
const startM = Number(first.slice(5, 7)) - 1;
const endY = Number(lastEnd.slice(0, 4));
const endM = Number(lastEnd.slice(5, 7)) - 1;
export const calendarMonths: { year: number; month: number; label: string }[] = [];
for (let y = startY, m = startM; y < endY || (y === endY && m <= endM + 1); ) {
  calendarMonths.push({ year: y, month: m, label: `${monthNames[m]} ${y}` });
  m += 1;
  if (m > 11) { m = 0; y += 1; }
  if (calendarMonths.length > 18) break;
}
