import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import type { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { crearContenedor } from '../_contenedor';
import FichaProducto from '../../../src/components/FichaProducto';
import PaginaFicha from '../../../src/pages/productos/[slug]/index.astro';
import { site } from '../../../src/lib/site';

const grupos = [
  {
    nombre: 'Kit',
    opciones: [
      {
        nombre: 'Kit negro',
        link: 'https://articulo.mercadolibre.cl/MLC-1-kit-_JM',
        precioTexto: '$12.990',
        fotos: [{ thumbSrc: '/t.jpg', thumbWidth: 10, thumbHeight: 10, fullSrc: '/f.jpg', fullWidth: 20, fullHeight: 20, alt: 'Foto 1' }],
      },
    ],
  },
];

const renderizar = (agotado?: true) =>
  renderToStaticMarkup(
    createElement(FichaProducto, {
      grupos,
      etiquetaGrupo: 'Diseño',
      etiquetaOpcion: 'Color',
      leyenda: 'Precio referencial al 04-12-2026 — ver precio vigente en Mercado Libre',
      resumen: 'Resumen',
      envio: site.envio,
      avisoAgotado: 'Aviso de prueba distinto',
      agotado,
      textoCtaPrincipal: 'Ver en Mercado Libre',
      textoCtaSecundario: 'Tienda',
      linkCtaSecundario: 'https://www.mercadolibre.cl/tienda',
    }),
  );

const aviso = /<p[^>]*data-testid="aviso-agotado"[^>]*>([^<]*)<\/p>/;

describe('[sitio] Ficha agotada', () => {
  it('Ficha agotada', () => {
    const html = renderizar(true);
    expect(html.match(aviso)?.[1]).toBe('Aviso de prueba distinto');
    expect(html).not.toContain('Despacho el mismo día vía Mercado Envíos');
    expect(html).not.toContain('data-testid="badge-envio"');
    expect(html).toMatch(/data-testid="aviso-agotado"[^>]*>[^<]*<\/p><div aria-live="polite">/);
  });

  it('el texto del aviso sale de site.avisoAgotado', () => {
    expect(site.avisoAgotado).toBe('Agotado por ahora');
  });

  it('el aviso lleva las clases de la píldora de envío', () => {
    const clases = (html: string, testid: string) => html.match(new RegExp(`<p[^>]*data-testid="${testid}"[^>]*class="([^"]*)"|<p[^>]*class="([^"]*)"[^>]*data-testid="${testid}"`));
    const aviso = clases(renderizar(true), 'aviso-agotado');
    const envio = clases(renderizar(), 'badge-envio');
    expect(aviso?.[1] ?? aviso?.[2]).toBe(envio?.[1] ?? envio?.[2]);
  });

  it('el aviso no es una región viva', () => {
    expect(renderizar(true).match(/<p[^>]*data-testid="aviso-agotado"[^>]*>/)?.[0]).not.toMatch(/aria-live|role=/);
  });

  it('precio, leyenda y enlaces a Mercado Libre no cambian', () => {
    const agotada = renderizar(true);
    expect(agotada).toContain('$12.990');
    expect(agotada).toContain('Precio referencial al 04-12-2026');
    expect(agotada).toContain('href="https://articulo.mercadolibre.cl/MLC-1-kit-_JM"');
    expect(agotada).toContain('href="https://www.mercadolibre.cl/tienda"');
    expect(agotada).toContain('data-cta="ver-en-mercado-libre"');
  });

  it('Ficha disponible', () => {
    const html = renderizar();
    expect(html).not.toContain('Aviso de prueba distinto');
    expect(html).not.toContain('data-testid="aviso-agotado"');
    expect(html).toContain('Despacho el mismo día vía Mercado Envíos');
    expect(html).toContain('data-testid="badge-envio"');
  });
});

const carpetaFichas = path.resolve(import.meta.dirname, '../../../content/productos');
const fichaDeTipo = (tipo: string) => {
  const fichas = readdirSync(carpetaFichas)
    .sort()
    .map((nombre) => matter(readFileSync(path.join(carpetaFichas, nombre), 'utf-8')).data);
  const ficha = fichas.find((datos) => datos.tipo === tipo && !datos.agotado);
  if (!ficha) throw new Error(`Sin ficha de tipo ${tipo} y disponible`);
  return ficha;
};

const ofertas = (html: string): { availability: string }[] =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .map((coincidencia) => JSON.parse(coincidencia[1]))
    .flatMap((nodo) => [nodo.offers, ...(nodo.hasVariant ?? []).map((variante: { offers: unknown }) => variante.offers)])
    .filter(Boolean);

describe('página de producto de una ficha agotada', () => {
  let contenedor: AstroContainer;

  beforeAll(async () => {
    contenedor = await crearContenedor();
  });

  const pagina = (data: Record<string, unknown>) =>
    contenedor.renderToString(PaginaFicha, { props: { producto: { data } }, params: { slug: data.slug as string } });

  it.each(['simple', 'familia'])('la ficha %s con agotado muestra site.avisoAgotado, sin despacho y con OutOfStock', async (tipo) => {
    const html = await pagina({ ...fichaDeTipo(tipo), agotado: true });
    expect(html).toMatch(new RegExp(`data-testid="aviso-agotado"[^>]*>${site.avisoAgotado}</p><div aria-live="polite">`));
    expect(html).not.toContain('data-testid="badge-envio"');
    const disponibilidades = ofertas(html).map((oferta) => oferta.availability);
    expect(disponibilidades.length).toBeGreaterThan(0);
    expect(new Set(disponibilidades)).toEqual(new Set(['https://schema.org/OutOfStock']));
  });

  it.each(['simple', 'familia'])('la ficha %s sin agotado no muestra el aviso y conserva el despacho e InStock', async (tipo) => {
    const html = await pagina(fichaDeTipo(tipo));
    expect(html).not.toContain(site.avisoAgotado);
    expect(html).toContain(site.envio);
    expect(new Set(ofertas(html).map((oferta) => oferta.availability))).toEqual(new Set(['https://schema.org/InStock']));
  });
});
