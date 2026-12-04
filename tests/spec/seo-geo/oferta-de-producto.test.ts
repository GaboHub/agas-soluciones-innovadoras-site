import { describe, expect, it } from 'vitest';
import { buildOffer, buildProduct, buildProductGroup } from '../../../src/lib/seo';

const base = { url: 'https://articulo.mercadolibre.cl/MLC-1-prueba-_JM', precio: 12490 };

describe('[seo-geo] Oferta de producto', () => {
  it('Oferta completa', () => {
    const oferta = JSON.parse(JSON.stringify(buildOffer({ ...base, condicion: 'new' })));
    expect(oferta).toEqual({
      '@type': 'Offer',
      url: base.url,
      price: 12490,
      priceCurrency: 'CLP',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': 'https://agassoluciones.cl/#organizacion' },
    });
  });

  it('Oferta de ficha agotada', () => {
    const oferta = JSON.parse(JSON.stringify(buildOffer({ ...base, condicion: 'new', agotado: true })));
    expect(oferta.availability).toBe('https://schema.org/OutOfStock');
    expect(buildOffer({ ...base, condicion: 'new', agotado: false }).availability).toBe('https://schema.org/InStock');
  });

  it('toda Offer de una ficha agotada, simple o con variantes, trae OutOfStock', () => {
    const ficha = {
      titulo: 'Ficha',
      resumen: 'Resumen',
      permalink: base.url,
      precioReferencial: base.precio,
      condicion: 'new' as const,
      agotado: true,
    };
    expect(buildProduct(ficha, []).offers.availability).toBe('https://schema.org/OutOfStock');
    expect(buildProduct({ ...ficha, agotado: undefined }, []).offers.availability).toBe('https://schema.org/InStock');
    const opciones = [
      { nombre: 'Azul', link: `${base.url}-a`, precio: 1000, ejes: {} },
      { nombre: 'Rojo', link: `${base.url}-r`, precio: 2000, ejes: {} },
    ];
    const variantes = (agotado: boolean | undefined) =>
      buildProductGroup({ ...ficha, slug: 'ficha', agotado }, { agrupada: false, gruposFicha: [{ nombre: 'Color', opciones }] }, []).hasVariant;
    expect(variantes(true).map((variante) => variante.offers.availability)).toEqual([
      'https://schema.org/OutOfStock',
      'https://schema.org/OutOfStock',
    ]);
    expect(variantes(undefined).map((variante) => variante.offers.availability)).toEqual([
      'https://schema.org/InStock',
      'https://schema.org/InStock',
    ]);
  });

  it('mapea used y refurbished a su condición de schema.org', () => {
    expect(buildOffer({ ...base, condicion: 'used' }).itemCondition).toBe('https://schema.org/UsedCondition');
    expect(buildOffer({ ...base, condicion: 'refurbished' }).itemCondition).toBe(
      'https://schema.org/RefurbishedCondition',
    );
  });
});
