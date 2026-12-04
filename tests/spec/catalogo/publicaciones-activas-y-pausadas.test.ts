import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  borrar,
  crearContexto,
  crearRaizCurada,
  existe,
  generar,
  leerFicha,
  permalinkDeFixture,
  SLUG_MAP_FIXTURE,
  slugsGenerados,
  type Corrida,
} from './_arnes';

const COLA = `### Descripción

Bienvenido a la tienda de fixture.

Producto de prueba para el generador del catálogo.

### Reviews

Sin reviews aún.

### Imágenes
`;

const linkDe = (id: string) => `https://articulo.mercadolibre.cl/MLC-${id.slice(3)}-publicacion-_JM`;

const bloque = (id: string, estado: string, familiaMl?: string, catalogo = false) => `- **ML Item ID:** ${id}
- **Link:** ${linkDe(id)}
- **Estado:** ${estado}
- **Condición:** new
- **Catálogo:** ${catalogo ? 'Sí' : 'No'}
${familiaMl ? `- **Familia ML:** ${familiaMl}\n` : ''}- **Precio:** $4.490
- **Stock disponible:** 0
- **Vendidos:** 1

${COLA}`;

const suelta = (titulo: string, id: string, estado: string, userProductId?: string, catalogo = false) =>
  `# ${titulo}\n\n${bloque(id, estado, userProductId ? `${titulo} (user_product_id ${userProductId})` : undefined, catalogo)}`;

const familia = (titulo: string, miembros: { id: string; estado: string; color: string }[]) =>
  `# Familia: ${titulo}\n\n- **Miembros:** ${miembros.length}\n\n${miembros
    .map(({ id, estado, color }) => `## ${titulo} ${color}\n\n${bloque(id, estado, `${titulo} (user_product_id MLCU950)`)}`)
    .join('\n')}`;

const escribirPublicacion = (contexto: string, carpeta: string, texto: string) => {
  const destino = path.join(contexto, 'publicaciones', carpeta);
  mkdirSync(destino, { recursive: true });
  writeFileSync(path.join(destino, 'publicacion.md'), texto);
};

let contexto: string;
let raiz: string;
let corrida: Corrida;

beforeAll(async () => {
  contexto = await crearContexto();
  escribirPublicacion(contexto, 'MLC1020-gemela-pausada', suelta('Gemela Pausada Fixture', 'MLC1020', 'paused', 'MLCU900'));
  escribirPublicacion(contexto, 'MLC1021-gemela-activa', suelta('Gemela Activa Fixture', 'MLC1021', 'active', 'MLCU900'));
  escribirPublicacion(contexto, 'MLC1022-suelta-pausada', suelta('Suelta Pausada Fixture', 'MLC1022', 'paused', 'MLCU901'));
  escribirPublicacion(contexto, 'MLC1024-suelta-pausada-sin-id', suelta('Suelta Sin Id Fixture', 'MLC1024', 'paused'));
  escribirPublicacion(contexto, 'MLC1025-par-pausado-catalogo', suelta('Par Pausado Catalogo Fixture', 'MLC1025', 'paused', 'MLCU960', true));
  escribirPublicacion(contexto, 'MLC1026-par-pausado-sin-catalogo', suelta('Par Pausado Sin Catalogo Fixture', 'MLC1026', 'paused', 'MLCU960'));
  escribirPublicacion(contexto, 'MLC1023-activa-con-id-de-familia', suelta('Activa Con Id De Familia Fixture', 'MLC1023', 'active', 'MLCU950'));
  escribirPublicacion(
    contexto,
    'familia-toda-pausada',
    familia('Familia Pausada Fixture', [
      { id: 'MLC5001', estado: 'paused', color: 'Azul' },
      { id: 'MLC5002', estado: 'paused', color: 'Rojo' },
    ]),
  );
  raiz = crearRaizCurada();
  corrida = await generar({
    contexto,
    raiz,
    slugMap: [
      ...SLUG_MAP_FIXTURE,
      { prefijo: 'MLC1021', slug: 'gemela-activa', titulo: 'Gemela Activa Fixture' },
      { prefijo: 'MLC1022', slug: 'suelta-pausada', titulo: 'Suelta Pausada Fixture' },
      { prefijo: 'MLC1025', slug: 'par-pausado-catalogo', titulo: 'Par Pausado Catalogo Fixture' },
      { prefijo: 'MLC1026', slug: 'par-pausado-sin-catalogo', titulo: 'Par Pausado Sin Catalogo Fixture' },
      { prefijo: 'MLC1024', slug: 'suelta-sin-id', titulo: 'Suelta Sin Id Fixture' },
      { prefijo: 'MLC1023', slug: 'activa-con-id-de-familia', titulo: 'Activa Con Id De Familia Fixture' },
      { prefijo: 'familia-toda-pausada', slug: 'familia-pausada', titulo: 'Familia Pausada Fixture' },
    ],
  });
});

afterAll(() => {
  borrar(contexto, raiz);
});

describe('[catalogo] Publicaciones activas y pausadas', () => {
  it('Gemela de catálogo cerrada', () => {
    const ficha = leerFicha(raiz, 'lamina-activa');
    expect(ficha.data.permalink).toBe(permalinkDeFixture('MLC1006-activa-de-cerrada'));
    expect(ficha.data.permalink).not.toBe(permalinkDeFixture('MLC1005-gemela-cerrada'));
    expect(corrida.avisos).toContain('⚠ MLC1005-gemela-cerrada: estado closed, se descarta');
  });

  it('Gemela pausada', () => {
    const ficha = leerFicha(raiz, 'gemela-activa');
    expect(ficha.data.permalink).toBe(linkDe('MLC1021'));
    expect(ficha.data).not.toHaveProperty('agotado');
    expect(corrida.avisos).toContain('⚠ MLC1020-gemela-pausada: estado paused con gemela activa, se descarta');
    expect(slugsGenerados(raiz).filter((slug) => slug.startsWith('gemela-pausada'))).toEqual([]);
    expect(corrida.avisos.some((aviso) => aviso.includes('Carpeta sin mapeo explícito: MLC1020'))).toBe(false);
  });

  it('Miembro pausado', () => {
    const ficha = leerFicha(raiz, 'audifonos-fixture');
    const links = (ficha.data.miembros as { link: string }[]).map((miembro) => miembro.link);
    expect(links).toEqual([
      permalinkDeFixture('familia-audifonos-fixture', 'miembro', 'MLC2001'),
      permalinkDeFixture('familia-audifonos-fixture', 'miembro', 'MLC2002'),
      permalinkDeFixture('familia-audifonos-fixture', 'miembro', 'MLC2005'),
      permalinkDeFixture('familia-audifonos-fixture', 'miembro', 'MLC2004'),
      permalinkDeFixture('familia-audifonos-fixture', 'miembro', 'MLC2006'),
    ]);
    expect(corrida.avisos).toContain('⚠ Audifonos Fixture Inalambricos Rosado: estado paused, se descarta');
    expect(JSON.stringify(ficha.data)).not.toContain('MLC-2003');
    expect(ficha.data).not.toHaveProperty('agotado');
  });

  it('Suelta pausada', () => {
    const ficha = leerFicha(raiz, 'suelta-pausada');
    expect(ficha.data.agotado).toBe(true);
    expect(ficha.data.permalink).toBe(linkDe('MLC1022'));
    expect(corrida.avisos).toContain('⚠ suelta-pausada: sin publicación activa, ficha agotada');
    const claves = Object.keys(ficha.data);
    expect(claves.indexOf('agotado')).toBe(claves.indexOf('condicion') + 1);
  });

  it('Suelta pausada sin user_product_id', () => {
    const ficha = leerFicha(raiz, 'suelta-sin-id');
    expect(ficha.data.agotado).toBe(true);
    expect(corrida.avisos).toContain('⚠ suelta-sin-id: sin publicación activa, ficha agotada');
  });

  it('Gemelas pausadas de catálogo y no catálogo', () => {
    expect(leerFicha(raiz, 'par-pausado-catalogo').data.agotado).toBe(true);
    expect(leerFicha(raiz, 'par-pausado-sin-catalogo').data.agotado).toBe(true);
    expect(corrida.avisos.some((aviso) => aviso.includes('duplicada de una publicación de catálogo (MLCU960)'))).toBe(false);
  });

  it('Familia entera pausada', () => {
    const ficha = leerFicha(raiz, 'familia-pausada');
    expect(ficha.data.agotado).toBe(true);
    expect((ficha.data.miembros as { link: string }[]).map((miembro) => miembro.link)).toEqual([linkDe('MLC5001'), linkDe('MLC5002')]);
    expect(corrida.avisos).toContain('⚠ familia-pausada: sin publicación activa, ficha agotada');
    expect(corrida.avisos.some((aviso) => aviso.includes('Familia Pausada Fixture Azul: estado paused'))).toBe(false);
  });

  it('Publicación cerrada', () => {
    expect(existe(raiz, 'content/productos/cerrada-suelta.md')).toBe(false);
    expect(corrida.avisos).toContain('⚠ MLC1012-cerrada-suelta: estado closed, se descarta');
    expect(corrida.avisos.some((aviso) => aviso.includes('Carpeta sin mapeo explícito: MLC1012'))).toBe(false);
  });

  it('solo las fichas sin publicación activa llevan agotado', () => {
    const agotadas = slugsGenerados(raiz).filter((slug) => 'agotado' in leerFicha(raiz, slug).data);
    expect(agotadas).toEqual([
      'familia-pausada',
      'par-pausado-catalogo',
      'par-pausado-sin-catalogo',
      'suelta-pausada',
      'suelta-sin-id',
    ]);
  });

  it('avisa el miembro cerrado de una familia sin miembros publicables', () => {
    expect(corrida.avisos.some((aviso) => aviso.includes('Familia Vacia Fixture Azul: estado closed'))).toBe(true);
  });

  it('Familia sin miembros publicables', () => {
    expect(existe(raiz, 'content/productos/familia-vacia.md')).toBe(false);
    expect(corrida.avisos.filter((aviso) => aviso.includes('familia sin miembros activos'))).toEqual([
      '⚠ familia-vacia: familia sin miembros activos, se omite',
    ]);
  });
});
