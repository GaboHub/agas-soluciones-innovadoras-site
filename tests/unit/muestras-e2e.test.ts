import { describe, expect, it } from 'vitest';
import { elegirFichas, muestras } from '../../e2e/spec/_muestras';

const colores = (cantidad: number) => Array.from({ length: cantidad }, (_, indice) => ({ color: `c${indice}` }));
const conGrupos = (slug: string, agotado?: true) => ({ slug, tipo: 'familia', grupos: [{ diseno: 'd', colores: colores(2) }], ...(agotado && { agotado }) });
const conSelect = (slug: string, agotado?: true) => ({ slug, tipo: 'variantes', variantes: Array.from({ length: 11 }), ...(agotado && { agotado }) });
const simple = (slug: string, agotado?: true) => ({ slug, tipo: 'simple', ...(agotado && { agotado }) });
const formasDeSelect = {
  'más de 10 variantes': {
    exacta: (slug: string) => ({ slug, tipo: 'variantes', variantes: Array.from({ length: 10 }) }),
    excedida: (slug: string) => ({ slug, tipo: 'variantes', variantes: Array.from({ length: 11 }) }),
  },
  'más de 10 grupos': {
    exacta: (slug: string) => ({ slug, tipo: 'familia', grupos: Array.from({ length: 10 }, () => ({ colores: colores(2) })) }),
    excedida: (slug: string) => ({ slug, tipo: 'familia', grupos: Array.from({ length: 11 }, () => ({ colores: colores(2) })) }),
  },
  'más de 10 colores en un grupo': {
    exacta: (slug: string) => ({ slug, tipo: 'familia', grupos: [{ colores: colores(10) }] }),
    excedida: (slug: string) => ({ slug, tipo: 'familia', grupos: [{ colores: colores(11) }] }),
  },
};

const orden = ['grupos-agotada', 'grupos-disponible', 'select-agotada', 'select-disponible', 'simple-agotada', 'simple-disponible'];
const fichas = () => [
  conGrupos('grupos-agotada', true),
  conGrupos('grupos-disponible'),
  conSelect('select-agotada', true),
  conSelect('select-disponible'),
  simple('simple-agotada', true),
  simple('simple-disponible'),
];

describe('muestras de e2e por estructura', () => {
  it('cada estructura toma la primera ficha disponible aunque una agotada la preceda', () => {
    const elegidas = elegirFichas(fichas(), orden);
    expect(elegidas.fichaConGrupos.slug).toBe('grupos-disponible');
    expect(elegidas.fichaConSelect.slug).toBe('select-disponible');
    expect(elegidas.fichaSimple.slug).toBe('simple-disponible');
  });

  it('la elegida es la primera según el orden del catálogo, no según el de lectura', () => {
    const delReves = [conGrupos('g2'), conGrupos('g1')];
    const completas = [...delReves, conSelect('v'), simple('s')];
    expect(elegirFichas(completas, ['g1', 'g2', 'v', 's']).fichaConGrupos.slug).toBe('g1');
  });

  it.each(Object.entries(formasDeSelect))('fichaConSelect reconoce %s y descarta la que llega justo al umbral', (_forma, { exacta, excedida }) => {
    const candidatas = [exacta('select-exacta'), excedida('select-excedida'), conGrupos('g'), simple('s')];
    const elegidas = elegirFichas(candidatas, ['select-exacta', 'select-excedida', 'g', 's']);
    expect(elegidas.fichaConSelect.slug).toBe('select-excedida');
  });

  it('sin fichas disponibles con grupos falla aunque exista una agotada con grupos', () => {
    const candidatas = [conGrupos('solo-agotada', true), conSelect('v'), simple('s')];
    expect(() => elegirFichas(candidatas, ['solo-agotada', 'v', 's'])).toThrow('fichas con grupos');
  });

  it.each(['fichaConGrupos', 'fichaConSelect', 'fichaSimple'] as const)('%s real no es una ficha agotada', (clave) => {
    expect(muestras[clave].datos.agotado, muestras[clave].slug).toBeUndefined();
  });

  it('el listado de fichas conserva las agotadas', () => {
    expect(muestras.fichas.filter((ficha) => ficha.agotado === true)).toHaveLength(6);
  });
});
