import { expect, test } from '@playwright/test';
import faqs from '../../../src/data/faqs.json' with { type: 'json' };
import resenas from '../../../src/data/resenas.json' with { type: 'json' };
import site from '../../../src/data/site.json' with { type: 'json' };
import { muestras } from '../_muestras';

const normalizar = (texto: string) => texto.replace(/\s+/g, ' ').trim();

test.describe('[sitio] Home', () => {
  test('Estructura', async ({ page }) => {
    await page.goto('/');
    const titulos = page.getByRole('heading', { level: 1 });
    await expect(titulos).toHaveCount(1);
    expect(normalizar((await titulos.textContent()) ?? '')).toBe(site.hero.titulo);
    await expect(titulos.getByText(site.hero.acentuada, { exact: true })).toBeVisible();
    const tarjetas = await page
      .locator('main a[href^="/categorias/"]')
      .evaluateAll((enlaces) => enlaces.map((enlace) => enlace.getAttribute('href')));
    expect(tarjetas).toEqual(site.categorias.map((categoria) => `/categorias/${categoria.slug}/`));
    for (const categoria of site.categorias) {
      const tarjeta = page.locator(`main a[href="/categorias/${categoria.slug}/"]`);
      await expect(tarjeta.getByText(categoria.nombre, { exact: true })).toBeVisible();
      await expect(tarjeta.locator('svg').first()).toBeVisible();
    }
    for (const sello of site.sellosConfianza) await expect(page.getByText(sello, { exact: true })).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: site.ctaHeader }).first()).toHaveAttribute('href', site.mercadolibre.tienda);
    for (const faq of faqs.global.slice(0, 3)) await expect(page.getByText(faq.pregunta, { exact: true })).toBeVisible();
  });

  test('Más reseñadas', async ({ page }) => {
    const conResenas = muestras.fichas
      .filter((ficha) => !ficha.agotado && (ficha.reviews?.cantidad ?? 0) > 0)
      .sort(
        (a, b) =>
          b.reviews.cantidad - a.reviews.cantidad ||
          b.reviews.promedio - a.reviews.promedio ||
          a.slug.localeCompare(b.slug),
      );
    expect(conResenas.length).toBeGreaterThan(4);
    await page.goto('/');
    const tarjetas = (
      await page.locator('main a[href^="/productos/"]').evaluateAll((enlaces) =>
        enlaces.filter((enlace) => !enlace.closest('figure')).map((enlace) => enlace.getAttribute('href')!),
      )
    ).filter((href) => href !== '/productos/');
    expect(tarjetas).toEqual(conResenas.slice(0, 4).map((ficha) => `/productos/${ficha.slug}/`));
  });

  test('Reseñas destacadas', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByText(`${resenas.promedioGeneral.toFixed(1)} de 5 estrellas con ${resenas.totalReviews} reseñas`),
    ).toBeVisible();
    expect(resenas.destacadas.length).toBeGreaterThan(0);
    for (const destacada of resenas.destacadas) {
      const reseña = page.locator('main figure').filter({ hasText: destacada.texto });
      await expect(reseña.locator(`a[href="/productos/${destacada.productoSlug}/"]`)).toHaveCount(1);
    }
  });

  test('Carril de reseñas en móvil', async ({ page }) => {
    for (const ancho of [320, 390]) {
      await page.setViewportSize({ width: ancho, height: 844 });
      await page.goto('/');
      const carril = page.locator('#resenas-titulo').locator('xpath=ancestor::section[1]//ul');
      await expect(carril, `${ancho}px`).toHaveCount(1);
      const medida = await carril.evaluate((lista) => {
        const estilo = getComputedStyle(lista);
        const cajas = [...lista.children].map((item) => item.getBoundingClientRect());
        return {
          snap: estilo.scrollSnapType,
          desborde: estilo.overflowX,
          tarjetas: cajas.length,
          mismaFila: new Set(cajas.map((caja) => Math.round(caja.top))).size === 1,
          documento: document.documentElement.scrollWidth,
        };
      });
      expect(medida.snap, `${ancho}px`).toContain('x');
      expect(medida.desborde, `${ancho}px`).toBe('auto');
      expect(medida.tarjetas, `${ancho}px`).toBe(resenas.destacadas.length);
      expect(medida.mismaFila, `${ancho}px`).toBe(true);
      expect(medida.documento, `${ancho}px`).toBeLessThanOrEqual(ancho);
    }
  });
});
