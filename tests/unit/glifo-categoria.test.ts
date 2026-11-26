import { beforeAll, describe, expect, it } from 'vitest';
import type { experimental_AstroContainer as AstroContainer } from 'astro/container';
import GlifoCategoria from '../../src/components/GlifoCategoria.astro';
import { crearContenedor } from '../spec/_contenedor';
import { site } from '../../src/lib/site';

let contenedor: AstroContainer;

const glifo = (slug: string) => contenedor.renderToString(GlifoCategoria, { props: { slug } });

const FIGURAS = /<(?:rect|path|circle)\b[^>]*>/g;

beforeAll(async () => {
  contenedor = await crearContenedor();
});

describe('GlifoCategoria', () => {
  it('cada categoría de site.json tiene un glifo propio, distinto del de respaldo', async () => {
    const respaldo = await glifo('sin-glifo-propio');
    const glifos = await Promise.all(site.categorias.map((categoria) => glifo(categoria.slug)));
    for (const [indice, html] of glifos.entries()) {
      expect(html, site.categorias[indice].slug).not.toBe(respaldo);
    }
    expect(new Set(glifos).size).toBe(site.categorias.length);
  });

  it('el glifo de cables y adaptadores dibuja dos conectores y un cable, y no el de respaldo', async () => {
    const html = await glifo('cables-y-adaptadores');
    const figuras = [...html.matchAll(FIGURAS)].map(([figura]) => figura.replace(/\s*\/?>$/, '').replace(/\s+/g, ' '));
    expect(figuras).toEqual([
      '<rect x="3.5" y="5" width="5" height="5.5" rx="1.5"',
      '<path d="M4.75 5V3.5h2.5V5"',
      '<rect x="15.5" y="13.5" width="5" height="5.5" rx="1.5"',
      '<path d="M16.75 19v1.5h2.5V19"',
      '<path d="M6 10.5V15a3 3 0 0 0 6 0V9a3 3 0 0 1 6 0v4.5"',
    ]);
    expect(html).not.toContain('M6.5 18 12 6l5.5 12');
  });

  it('un slug desconocido cae al glifo de respaldo', async () => {
    const html = await glifo('sin-glifo-propio');
    expect(html).toContain('M6.5 18 12 6l5.5 12');
    expect([...html.matchAll(FIGURAS)]).toHaveLength(2);
  });
});
