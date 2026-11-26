import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCampanasPublicables, getCuponesPublicables, hoyEnChile, promociones, publicables } from '../../src/lib/promociones';

describe('hoyEnChile', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('devuelve una fecha en formato YYYY-MM-DD', () => {
    vi.stubEnv('AGAS_FECHA_BUILD', '');
    expect(hoyEnChile()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('usa AGAS_FECHA_BUILD cuando es una fecha válida', () => {
    vi.stubEnv('AGAS_FECHA_BUILD', '2031-03-10');
    expect(hoyEnChile()).toBe('2031-03-10');
  });

  it('ignora AGAS_FECHA_BUILD con formato inválido', () => {
    vi.stubEnv('AGAS_FECHA_BUILD', '10-03-2031');
    expect(hoyEnChile()).not.toBe('10-03-2031');
    expect(hoyEnChile()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

const cupones = [
  { id: 'cupon-a', nombre: 'Cupón A', porcentaje: 5, condicion: 'Condición A', desde: '2026-10-28', hasta: '2026-11-26' },
  { id: 'cupon-b', nombre: 'Cupón B', porcentaje: 5, condicion: 'Condición B', desde: '2026-10-28', hasta: '2026-11-26' },
];

describe('publicables', () => {
  it('incluye ambos cupones vigentes con estado vigente', () => {
    const resultado = publicables(cupones, '2026-11-01');
    expect(resultado.map((item) => item.id)).toEqual(['cupon-a', 'cupon-b']);
    expect(resultado.map((item) => item.estado)).toEqual(['vigente', 'vigente']);
  });

  it('el último día de vigencia siguen vigentes y al día siguiente ninguno', () => {
    const ultimo = publicables(cupones, '2026-11-26');
    expect(ultimo.map((item) => item.estado)).toEqual(['vigente', 'vigente']);
    expect(publicables(cupones, '2026-11-27')).toEqual([]);
  });

  it('el día anterior al inicio ambos son próximos y el día del inicio vigentes', () => {
    expect(publicables(cupones, '2026-10-27').map((item) => item.estado)).toEqual(['proxima', 'proxima']);
    expect(publicables(cupones, '2026-10-28').map((item) => item.estado)).toEqual(['vigente', 'vigente']);
  });
});

describe('getCuponesPublicables', () => {
  it('no devuelve cupones expirados', () => {
    const hoy = '2027-01-01';
    expect(getCuponesPublicables(hoy)).toEqual([]);
  });

  it('con fecha posterior a todas las ventanas devuelve arreglo vacío', () => {
    expect(getCuponesPublicables('2099-12-31')).toEqual([]);
  });

  it('el archivo curado no tiene cupones', () => {
    expect(promociones.cupones).toEqual([]);
    expect(promociones.cupones.map((cupon) => cupon.id)).not.toContain('nuevos-seguidores');
    expect(promociones.cupones.map((cupon) => cupon.id)).not.toContain('seguidores');
    expect(getCuponesPublicables('2026-11-26')).toEqual([]);
  });

  it('publica los cupones del archivo con su estado', async () => {
    vi.resetModules();
    vi.doMock('../../src/data/promociones.json', () => ({ default: { aclaracion: '', cupones, campanas: [], faqs: [] } }));
    const lib = await import('../../src/lib/promociones');
    expect(lib.getCuponesPublicables('2026-11-01')).toEqual(cupones.map((cupon) => ({ ...cupon, estado: 'vigente' })));
    expect(lib.getCuponesPublicables('2026-10-27')).toEqual(cupones.map((cupon) => ({ ...cupon, estado: 'proxima' })));
    expect(lib.getCuponesPublicables('2026-11-27')).toEqual([]);
    vi.doUnmock('../../src/data/promociones.json');
    vi.resetModules();
  });
});

describe('campañas curadas', () => {
  it('son las tres del período, con su ventana y su texto', () => {
    expect(promociones.campanas).toEqual([
      {
        id: 'oferta-noviembre-diciembre',
        nombre: 'Oferta vigente noviembre–diciembre',
        descripcion: 'Descuentos activos en nuestro catálogo de Mercado Libre durante el período.',
        desde: '2026-11-14',
        hasta: '2026-12-13',
      },
      {
        id: 'black-friday-2026',
        nombre: 'Black Friday',
        descripcion: 'Descuentos de Black Friday por tiempo limitado en nuestro catálogo de Mercado Libre.',
        desde: '2026-11-26',
        hasta: '2026-12-03',
      },
      {
        id: 'navidad-2026',
        nombre: 'Navidad',
        descripcion: 'Descuentos de Navidad en nuestro catálogo de Mercado Libre.',
        desde: '2026-12-04',
        hasta: '2026-12-25',
      },
    ]);
  });
});

describe('getCampanasPublicables', () => {
  it('no devuelve campañas expiradas', () => {
    const hoy = '2027-01-01';
    expect(getCampanasPublicables(hoy)).toEqual([]);
  });

  it('con fecha posterior a todas las ventanas devuelve arreglo vacío', () => {
    expect(getCampanasPublicables('2099-12-31')).toEqual([]);
  });

  it('las vigentes van antes que las próximas y respeta el orden por desde', () => {
    const resultado = getCampanasPublicables('2026-11-20');
    expect(resultado.map((item) => item.id)).toEqual(['oferta-noviembre-diciembre', 'black-friday-2026', 'navidad-2026']);
    expect(resultado.map((item) => item.estado)).toEqual(['vigente', 'proxima', 'proxima']);
  });

  it('black-friday-2026 pasa a vigente el 2026-11-26 y desaparece el 2026-12-04', () => {
    expect(getCampanasPublicables('2026-11-25').find((item) => item.id === 'black-friday-2026')?.estado).toBe('proxima');
    expect(getCampanasPublicables('2026-11-26').find((item) => item.id === 'black-friday-2026')?.estado).toBe('vigente');
    expect(getCampanasPublicables('2026-12-03').find((item) => item.id === 'black-friday-2026')?.estado).toBe('vigente');
    expect(getCampanasPublicables('2026-12-04').map((item) => item.id)).not.toContain('black-friday-2026');
  });

  it('oferta-noviembre-diciembre es próxima el 2026-11-13 y vigente el 2026-11-14', () => {
    const previo = getCampanasPublicables('2026-11-13');
    expect(previo.find((item) => item.id === 'oferta-noviembre-diciembre')?.estado).toBe('proxima');
    const inicio = getCampanasPublicables('2026-11-14');
    expect(inicio.find((item) => item.id === 'oferta-noviembre-diciembre')?.estado).toBe('vigente');
  });

  it('oferta-noviembre-diciembre es vigente hasta el 2026-12-13 y desaparece el 2026-12-14', () => {
    expect(getCampanasPublicables('2026-12-13').find((item) => item.id === 'oferta-noviembre-diciembre')?.estado).toBe('vigente');
    expect(getCampanasPublicables('2026-12-14').map((item) => item.id)).not.toContain('oferta-noviembre-diciembre');
  });

  it('ordena por desde ascendente dentro de cada grupo de estado', () => {
    const hoy = '2020-01-01';
    const resultado = getCampanasPublicables(hoy);
    expect(resultado).toHaveLength(3);
    expect(resultado.map((item) => item.desde)).toEqual(['2026-11-14', '2026-11-26', '2026-12-04']);
    expect(resultado.map((item) => item.estado)).toEqual(['proxima', 'proxima', 'proxima']);
  });
});
