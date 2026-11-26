import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import matter from 'gray-matter';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const textosPath = path.resolve(dirname, '../../src/data/textos-productos.json');
const productosDir = path.resolve(dirname, '../../content/productos');

const textos: Record<string, { descripcion: string; metaDescription: string }> = JSON.parse(
  readFileSync(textosPath, 'utf-8'),
);

const fichas = readdirSync(productosDir)
  .filter((archivo) => archivo.endsWith('.md'))
  .map((archivo) => matter(readFileSync(path.join(productosDir, archivo), 'utf-8')).data);
const slugsDeProductos = fichas.map((ficha) => ficha.slug as string);
const promedioPorSlug = new Map(fichas.map((ficha) => [ficha.slug as string, (ficha.reviews?.promedio as number) ?? null]));

describe('textos-productos.json', () => {
  it('tiene exactamente las mismas claves que los 33 slugs de productos', () => {
    const claves = Object.keys(textos);
    expect(claves.length).toBe(33);
    expect(new Set(claves)).toEqual(new Set(slugsDeProductos));
  });

  it.each(Object.entries(textos))('%s tiene descripcion y metaDescription no vacías', (_slug, texto) => {
    expect(typeof texto.descripcion).toBe('string');
    expect(texto.descripcion.length).toBeGreaterThan(0);
    expect(typeof texto.metaDescription).toBe('string');
    expect(texto.metaDescription.length).toBeGreaterThan(0);
  });

  it.each(Object.entries(textos))('%s tiene metaDescription de 160 caracteres o menos', (_slug, texto) => {
    expect(texto.metaDescription.length).toBeLessThanOrEqual(160);
  });

  it.each(Object.entries(textos))(
    '%s no cita un promedio de estrellas (N.N★) desactualizado respecto al frontmatter de la ficha',
    (slug, texto) => {
      const patronEstrellas = /(\d+\.\d+)★/g;
      const promedio = promedioPorSlug.get(slug) ?? null;
      for (const campo of [texto.descripcion, texto.metaDescription]) {
        for (const match of campo.matchAll(patronEstrellas)) {
          expect(promedio).not.toBeNull();
          expect(Number(match[1])).toBe(promedio);
        }
      }
    },
  );

  it.each([
    ['estuche-rigido-poliester-vidrio-switch-2', ['poliéster trenzado', 'gamuza', 'vidrio templado 9H']],
    ['kit-4en1-estuche-poliester-acrilica-grips-switch-2', ['Kit 4 en 1', 'nueve colores de grips', 'no sirve para Switch 1']],
    ['kit-5en1-estuche-rigido-grip-ergonomico-switch-2', ['Kit 5 en 1', 'negro con detalles azul y rojo', 'no se usan juntos']],
    ['cable-usb-c-usb-c-100w-1m', ['1 metro', '100W (20V/5A)', '480 Mbps', 'No transmite video']],
    ['cable-usb-a-usb-c-6a-1m', ['1 metro', 'Bulud S38', '6A', 'iPhone 15']],
    ['hub-usb-c-6en1-hdmi-4k', ['6 en 1', 'HDMI 4K a 30 Hz', '87W', 'sin drivers', 'DisplayPort Alt Mode']],
  ])('%s describe sus datos clave', (slug, claves) => {
    const texto = textos[slug as keyof typeof textos];
    for (const clave of claves) expect(texto.descripcion, clave).toContain(clave);
  });

  it('la ficha retirada del pack de 2 láminas Switch 1 no tiene texto', () => {
    expect(Object.keys(textos)).not.toContain('pack-2-laminas-vidrio-nintendo-switch');
  });
});
