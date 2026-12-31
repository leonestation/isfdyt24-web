// Novedades reales, con fecha y fuente. No se inventan noticias.
// La semilla vive en seed-content.json (única fuente: páginas estáticas
// y API del panel). El panel de administración publica sobre esa base;
// ver sistema/03-diseno/diseno-capa-comercial.md.
import seed from './seed-content.json';

export interface NewsItem {
  slug: string;
  date: string;
  dateLabel: string;
  /** Mes y año derivados de dateLabel (sin el día): para la miniatura de
      fecha, donde el día ya va como numeral. No es dato nuevo. */
  dateShort: string;
  title: string;
  excerpt: string;
  body: string[];
  source: string;
  sourceUrl: string;
  /** true si tiene página estática propia (semilla); las del panel se leen en /novedades/ver/. */
  staticPage?: boolean;
}

export const news: NewsItem[] = seed.news as NewsItem[];

export const newsBySlug = (slug: string) => news.find((n) => n.slug === slug);
