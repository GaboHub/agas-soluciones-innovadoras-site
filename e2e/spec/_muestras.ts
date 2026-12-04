import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import site from '../../src/data/site.json' with { type: 'json' };

const raiz = path.resolve(import.meta.dirname, '../..');

const frontmatter = (directorio: string) =>
  readdirSync(path.join(raiz, directorio))
    .filter((archivo) => archivo.endsWith('.md'))
    .map((archivo) => matter(readFileSync(path.join(raiz, directorio, archivo), 'utf-8')).data);

type Ficha = Record<string, any>;

const fichas: Ficha[] = frontmatter('content/productos');
const guias = frontmatter('content/guias');

const ordenDeCatalogo = site.categorias.flatMap((categoria) => categoria.productos);

const primera = <T>(items: T[], descripcion: string): T => {
  if (items.length === 0) throw new Error(`No hay ${descripcion} para usar como muestra`);
  return items[0];
};

const UMBRAL_SELECT = 10;

export const elegirFichas = (candidatas: Ficha[], orden: string[]) => {
  const enOrdenDeCatalogo = candidatas
    .filter((ficha) => ficha.agotado !== true)
    .sort((a, b) => orden.indexOf(a.slug) - orden.indexOf(b.slug));
  return {
    fichaConGrupos: primera(
      enOrdenDeCatalogo.filter((ficha) => Array.isArray(ficha.grupos) && ficha.grupos.length > 0),
      'fichas con grupos',
    ),
    fichaConSelect: primera(
      enOrdenDeCatalogo.filter(
        (ficha) =>
          (ficha.grupos?.length ?? 0) > UMBRAL_SELECT ||
          (ficha.grupos ?? []).some((grupo: { colores: unknown[] }) => grupo.colores.length > UMBRAL_SELECT) ||
          (ficha.variantes?.length ?? 0) > UMBRAL_SELECT,
      ),
      'fichas con select',
    ),
    fichaSimple: primera(
      enOrdenDeCatalogo.filter((ficha) => ficha.tipo === 'simple'),
      'fichas simples',
    ),
  };
};

const { fichaConGrupos, fichaConSelect, fichaSimple } = elegirFichas(fichas, ordenDeCatalogo);
const guia = primera(
  [...guias].sort((a, b) => a.titulo.localeCompare(b.titulo)),
  'guías',
);

export const muestras = {
  fichaConGrupos: { slug: fichaConGrupos.slug as string, datos: fichaConGrupos },
  fichaConSelect: { slug: fichaConSelect.slug as string, datos: fichaConSelect },
  fichaSimple: { slug: fichaSimple.slug as string, datos: fichaSimple },
  guia: { slug: guia.slug as string, datos: guia },
  fichas,
  guias,
};

export const paginasDeMuestra: string[] = [
  '/',
  '/productos/',
  `/productos/${muestras.fichaConGrupos.slug}/`,
  `/productos/${muestras.fichaSimple.slug}/`,
  '/promociones/',
  `/guias/${muestras.guia.slug}/`,
  '/contacto/',
];
