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

  it('el archivo curado trae los dos cupones de seguidores, con su ventana y su texto', () => {
    expect(promociones.cupones).toEqual([
      {
        id: 'nuevos-seguidores',
        nombre: 'Cupón nuevo seguidor',
        porcentaje: 5,
        condicion: 'Sigue nuestra tienda en Mercado Libre por primera vez y recibe un 5% de descuento para tu primera compra.',
        desde: '2026-11-27',
        hasta: '2026-12-26',
      },
      {
        id: 'seguidores',
        nombre: 'Cupón seguidores',
        porcentaje: 5,
        condicion: 'Si ya sigues nuestra tienda en Mercado Libre, tienes un 5% de descuento disponible para usar en tu próxima compra.',
        desde: '2026-11-27',
        hasta: '2026-12-26',
      },
    ]);
  });

  it('los cupones curados son próximos el 2026-11-26, vigentes del 2026-11-27 al 2026-12-26 y desaparecen el 2026-12-27', () => {
    expect(getCuponesPublicables('2026-11-26').map((item) => item.estado)).toEqual(['proxima', 'proxima']);
    expect(getCuponesPublicables('2026-11-27').map((item) => item.estado)).toEqual(['vigente', 'vigente']);
    expect(getCuponesPublicables('2026-12-26').map((item) => item.estado)).toEqual(['vigente', 'vigente']);
    expect(getCuponesPublicables('2026-12-27')).toEqual([]);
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
  it('son las dos del período, con su ventana y su texto', () => {
    expect(promociones.campanas).toEqual([
      {
        id: 'oferta-noviembre-diciembre',
        nombre: 'Oferta vigente noviembre–diciembre',
        descripcion: 'Descuentos activos en nuestro catálogo de Mercado Libre durante el período.',
        desde: '2026-11-14',
        hasta: '2026-12-13',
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
    expect(resultado.map((item) => item.id)).toEqual(['oferta-noviembre-diciembre', 'navidad-2026']);
    expect(resultado.map((item) => item.estado)).toEqual(['vigente', 'proxima']);
  });

  it('navidad-2026 es próxima el 2026-12-03, vigente del 2026-12-04 al 2026-12-25 y desaparece el 2026-12-26', () => {
    expect(getCampanasPublicables('2026-12-03').find((item) => item.id === 'navidad-2026')?.estado).toBe('proxima');
    expect(getCampanasPublicables('2026-12-04').find((item) => item.id === 'navidad-2026')?.estado).toBe('vigente');
    expect(getCampanasPublicables('2026-12-25').find((item) => item.id === 'navidad-2026')?.estado).toBe('vigente');
    expect(getCampanasPublicables('2026-12-26').map((item) => item.id)).not.toContain('navidad-2026');
  });

  it('black-friday-2026 ya no se publica en ninguna fecha', () => {
    expect(promociones.campanas.map((item) => item.id)).not.toContain('black-friday-2026');
    expect(getCampanasPublicables('2026-11-30').map((item) => item.id)).toEqual(['oferta-noviembre-diciembre', 'navidad-2026']);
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
    expect(resultado).toHaveLength(2);
    expect(resultado.map((item) => item.desde)).toEqual(['2026-11-14', '2026-12-04']);
    expect(resultado.map((item) => item.estado)).toEqual(['proxima', 'proxima']);
  });
});
