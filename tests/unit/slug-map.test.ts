import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { SLUG_MAP } from '../../scripts/generar-catalogo.mjs';
import site from '../../src/data/site.json';

const productosDir = path.resolve(import.meta.dirname, '../../content/productos');
const fichas = new Map(
  readdirSync(productosDir)
    .filter((archivo) => archivo.endsWith('.md'))
    .map((archivo) => {
      const { data } = matter(readFileSync(path.join(productosDir, archivo), 'utf-8'));
      return [data.slug as string, data] as const;
    }),
);
const slugsDeclarados = site.categorias.flatMap((categoria) => categoria.productos);
type Entrada = {
  slug: string;
  titulo: string;
  coloresMiembros?: Record<string, string>;
  agruparPorDiseno?: boolean;
  etiquetas?: { grupo: string; opcion: string };
};
const entradas = SLUG_MAP as Entrada[];
type Miembro = { link: string; atributos: { color: string } };
const colorPorId = (miembros: Miembro[]) =>
  Object.fromEntries(miembros.map((miembro) => [`MLC${miembro.link.match(/\/MLC-(\d+)-/)?.[1]}`, miembro.atributos.color]));
const SLUG_CONSERVADO = 'pack-2-laminas-vidrio-nintendo-switch';

describe('SLUG_MAP real', () => {
  it('slugs y prefijos son únicos', () => {
    expect(new Set(SLUG_MAP.map((entrada: { slug: string }) => entrada.slug)).size).toBe(SLUG_MAP.length);
    expect(new Set(SLUG_MAP.map((entrada: { prefijo: string }) => entrada.prefijo)).size).toBe(SLUG_MAP.length);
  });

  it('cada ficha declarada en site.json sale de una entrada y la única entrada sin ficha es la conservada para su slug', () => {
    const slugs = SLUG_MAP.map((entrada: { slug: string }) => entrada.slug);
    expect(slugsDeclarados.filter((slug) => !slugs.includes(slug))).toEqual([]);
    expect(slugs.filter((slug: string) => !fichas.has(slug))).toEqual([SLUG_CONSERVADO]);
  });

  it('el título de cada ficha es el de su entrada', () => {
    for (const entrada of entradas) {
      if (entrada.slug === SLUG_CONSERVADO) continue;
      expect(fichas.get(entrada.slug)?.titulo, entrada.slug).toBe(entrada.titulo);
    }
  });

  it('los colores, la agrupación y las etiquetas de cada ficha son los de su entrada', () => {
    for (const entrada of entradas) {
      const ficha = fichas.get(entrada.slug);
      if (!ficha) continue;
      if (entrada.coloresMiembros) {
        expect(colorPorId(ficha.miembros), entrada.slug).toEqual(entrada.coloresMiembros);
      }
      expect(Boolean(ficha.grupos), entrada.slug).toBe(Boolean(entrada.agruparPorDiseno));
      expect(ficha.etiquetaGrupo, entrada.slug).toBe(entrada.etiquetas?.grupo);
      expect(ficha.etiquetaOpcion, entrada.slug).toBe(entrada.etiquetas?.opcion);
    }
  });

  it('el kit 5en1 con grip ergonómico lleva el color de cada miembro', () => {
    const entrada = entradas.find((candidata) => candidata.slug === 'kit-5en1-estuche-rigido-grip-ergonomico-switch-2');
    expect(entrada?.coloresMiembros).toEqual({ MLC2450976939: 'Negro', MLC2450976937: 'Negro con detalles azul y rojo' });
    const ficha = fichas.get('kit-5en1-estuche-rigido-grip-ergonomico-switch-2');
    expect(ficha?.tipo).toBe('familia');
    expect(colorPorId(ficha?.miembros)).toEqual({ MLC2450976939: 'Negro', MLC2450976937: 'Negro con detalles azul y rojo' });
  });

  it('el kit 4en1 agrupa por carcasa y grips con las etiquetas de la entrada', () => {
    const entrada = entradas.find((candidata) => candidata.slug === 'kit-4en1-estuche-poliester-acrilica-grips-switch-2');
    expect(entrada?.agruparPorDiseno).toBe(true);
    expect(entrada?.etiquetas).toEqual({ grupo: 'Carcasa', opcion: 'Grips' });
    const ficha = fichas.get('kit-4en1-estuche-poliester-acrilica-grips-switch-2');
    expect(ficha?.tipo).toBe('familia');
    expect(ficha?.etiquetaGrupo).toBe('Carcasa');
    expect(ficha?.etiquetaOpcion).toBe('Grips');
    expect(ficha?.grupos.map((grupo: { diseno: string; colores: unknown[] }) => [grupo.diseno, grupo.colores.length])).toEqual([
      ['Acrilico Negro', 9],
      ['Acrilico Transparente', 9],
    ]);
  });
});
