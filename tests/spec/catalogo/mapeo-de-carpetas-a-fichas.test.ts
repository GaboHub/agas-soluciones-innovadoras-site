import { cpSync, renameSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { borrar, crearContexto, hashDeArbol, crearRaizCurada, existe, generar, leerFicha, permalinkDeFixture, slugsGenerados, type Corrida } from './_arnes';

let contexto: string;
let raiz: string;
let corrida: Corrida;

beforeAll(async () => {
  contexto = await crearContexto();
  raiz = crearRaizCurada();
  corrida = await generar({ contexto, raiz });
});

afterAll(() => {
  borrar(contexto, raiz);
});

const corridaCon = async (slugMap: unknown[]) => {
  const raizPropia = crearRaizCurada();
  try {
    const resultado = await generar({ contexto, raiz: raizPropia, slugMap });
    const slugs = slugsGenerados(raizPropia);
    const fichas = Object.fromEntries(slugs.map((slug) => [slug, leerFicha(raizPropia, slug)]));
    return { ...resultado, slugs, ficha: (slug: string) => fichas[slug] };
  } finally {
    borrar(raizPropia);
  }
};

describe('[catalogo] Mapeo de carpetas a fichas', () => {
  it('Prefijo sin carpeta', () => {
    expect(corrida.avisos).toContain('⚠ No se encontró carpeta para el prefijo MLC9, se omite no-existe');
    expect(existe(raiz, 'content/productos/no-existe.md')).toBe(false);
  });

  it('Carpeta sin mapeo', () => {
    const ficha = leerFicha(raiz, 'funda-x');
    expect(ficha.data.titulo).toBe('Funda X');
    expect(corrida.avisos).toContain('⚠ Carpeta sin mapeo explícito: MLC1010-funda-x → slug auto-generado "funda-x"');
  });

  it('Colisión de slug automático', () => {
    expect(leerFicha(raiz, 'funda-x-2').data.titulo).toBe('Funda X');
    expect(corrida.avisos).toContain('⚠ Carpeta sin mapeo explícito: MLC1011-funda-x-otra → slug auto-generado "funda-x-2"');
  });

  it('Slug y título salen de la entrada de SLUG_MAP', () => {
    const ficha = leerFicha(raiz, 'lamina-fixture');
    expect(ficha.data.slug).toBe('lamina-fixture');
    expect(ficha.data.titulo).toBe('Lámina Titulada Fixture Switch');
    expect(ficha.data.permalink).toBe(permalinkDeFixture('MLC1001-lamina-simple'));
  });

  it('el prefijo calza con la primera carpeta activa', async () => {
    const { ficha, avisos } = await corridaCon([{ prefijo: 'MLC100', slug: 'primera', titulo: 'Primera Fixture Switch' }]);
    expect(ficha('primera').data.permalink).toBe(permalinkDeFixture('MLC1001-lamina-simple'));
    expect(avisos.some((aviso) => aviso.includes('No se encontró carpeta'))).toBe(false);
  });

  it('una carpeta cerrada no cuenta para el prefijo', async () => {
    const { slugs, avisos } = await corridaCon([{ prefijo: 'MLC1005', slug: 'cerrada-mapeada', titulo: 'Cerrada Mapeada' }]);
    expect(avisos).toContain('⚠ No se encontró carpeta para el prefijo MLC1005, se omite cerrada-mapeada');
    expect(slugs).not.toContain('cerrada-mapeada');
  });

  it('una familia sin miembros publicables no consume el prefijo de la familia activa siguiente', async () => {
    const contextoPropio = await crearContexto();
    const raizPropia = crearRaizCurada();
    try {
      const publicaciones = path.join(contextoPropio, 'publicaciones');
      renameSync(path.join(publicaciones, 'familia-sin-activos'), path.join(publicaciones, 'familia-prefijo-compartido-1'));
      cpSync(path.join(publicaciones, 'familia-audifonos-fixture'), path.join(publicaciones, 'familia-prefijo-compartido-2'), { recursive: true });
      const slugMap = [{ prefijo: 'familia-prefijo-compartido', slug: 'ficha-mapeada', titulo: 'Ficha Mapeada' }];
      const resultado = await generar({ contexto: contextoPropio, raiz: raizPropia, slugMap });
      expect(leerFicha(raizPropia, 'ficha-mapeada').data.titulo).toBe('Ficha Mapeada');
      expect(resultado.avisos.some((aviso) => aviso.includes('Carpeta sin mapeo explícito: familia-prefijo-compartido'))).toBe(false);
      expect(resultado.avisos.some((aviso) => aviso.includes('No se encontró carpeta para el prefijo familia-prefijo-compartido'))).toBe(false);
      expect(existe(raizPropia, 'content/productos/familia-vacia-fixture.md')).toBe(false);
      expect(resultado.avisos).toContain('⚠ familia-prefijo-compartido-1: familia sin miembros activos, se omite');
      expect(resultado.avisos).toContain('⚠ Familia Vacia Fixture Azul: estado closed, se descarta');
    } finally {
      borrar(contextoPropio, raizPropia);
    }
  });

  it('Prefijos solapados', async () => {
    const raizPropia = crearRaizCurada();
    try {
      const antes = hashDeArbol(raizPropia);
      const slugMap = [
        { prefijo: 'familia-kit', slug: 'kit', titulo: 'Kit' },
        { prefijo: 'familia-kit-2', slug: 'kit-2', titulo: 'Kit 2' },
      ];
      const error = await generar({ contexto, raiz: raizPropia, slugMap }).then(
        () => null,
        (causa: Error) => causa,
      );
      expect(error?.message).toBe('Prefijos solapados en SLUG_MAP: "familia-kit" es prefijo de "familia-kit-2"');
      expect(hashDeArbol(raizPropia)).toBe(antes);
    } finally {
      borrar(raizPropia);
    }
  });
});
