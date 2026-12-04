import { test, expect, type Page } from '@playwright/test';
import { esperarHidratacion } from './hidratacion';
import { construirGruposFicha } from '../src/lib/ficha';
import { muestras } from './spec/_muestras';

const fichaFundas = muestras.fichas.find(({ slug }) => slug === 'fundas-silicona-grips-control-ps5')!;
const { gruposFicha: grupos } = construirGruposFicha(fichaFundas as never);
const opcionesDe = (page: Page, etiqueta: string) =>
  page
    .locator(`xpath=//main//*[self::p or self::label][starts-with(normalize-space(.), "${etiqueta}:")]/..`)
    .first()
    .getByRole('button');

test.describe('familia de fundas PS5', () => {
  test('agrupa por diseño (un botón por diseño de la ficha) y muestra selector de color', async ({ page }) => {
    await page.goto('/productos/fundas-silicona-grips-control-ps5/');
    await esperarHidratacion(page);
    await expect(opcionesDe(page, 'Diseño')).toHaveText(grupos.map(({ nombre }) => nombre));
    await expect(opcionesDe(page, 'Color')).toHaveText(grupos[0].opciones.map(({ nombre }) => nombre));
  });

  test('el link de Mercado Libre cambia según el color elegido', async ({ page }) => {
    await page.goto('/productos/fundas-silicona-grips-control-ps5/');
    await esperarHidratacion(page);
    const cta = page.locator('[data-cta="ver-en-mercado-libre"]');
    const hrefInicial = await cta.getAttribute('href');
    expect(hrefInicial).toMatch(/^https:\/\/articulo\.mercadolibre\.cl\/MLC-/);

    const { link, nombre } = grupos[0].opciones[1];
    const inactivo = opcionesDe(page, 'Color').filter({ hasText: new RegExp(`^${nombre}$`) });
    await expect(inactivo).toHaveAttribute('aria-pressed', 'false');
    await inactivo.click();
    await expect(cta).not.toHaveAttribute('href', hrefInicial ?? '');
    await expect(cta).toHaveAttribute('href', link);
  });

  test('cambiar el diseño conserva el color elegido y apunta al link de ese color en el diseño nuevo', async ({ page }) => {
    await page.goto('/productos/fundas-silicona-grips-control-ps5/');
    await esperarHidratacion(page);
    const cta = page.locator('[data-cta="ver-en-mercado-libre"]');

    const destino = grupos.find(({ nombre }) => nombre === 'Camo Blanco')!;
    const compartido = grupos[0].opciones.find(
      ({ nombre }, indice) => indice > 0 && destino.opciones.findIndex((candidata) => candidata.nombre === nombre) > 0,
    )!;
    const enDestino = destino.opciones.find(({ nombre }) => nombre === compartido.nombre)!;

    const colorElegido = () => opcionesDe(page, 'Color').filter({ hasText: new RegExp(`^${compartido.nombre}$`) });
    await colorElegido().click();
    await expect(colorElegido()).toHaveAttribute('aria-pressed', 'true');
    await expect(cta).toHaveAttribute('href', compartido.link);

    await opcionesDe(page, 'Diseño').filter({ hasText: /^Camo Blanco$/ }).click();
    await expect(page.getByText('Diseño:', { exact: false })).toContainText('Camo Blanco');
    await expect(opcionesDe(page, 'Color')).toHaveText(destino.opciones.map(({ nombre }) => nombre));
    await expect(colorElegido()).toHaveAttribute('aria-pressed', 'true');
    await expect(cta).toHaveAttribute('href', enDestino.link);
    expect(enDestino.link).not.toBe(compartido.link);
  });

  test('el CTA de la familia se abre en pestaña nueva con noopener', async ({ page }) => {
    await page.goto('/productos/fundas-silicona-grips-control-ps5/');
    await esperarHidratacion(page);
    const cta = page.locator('[data-cta="ver-en-mercado-libre"]');
    await expect(cta).toHaveAttribute('target', '_blank');
    await expect(cta).toHaveAttribute('rel', /noopener/);
  });
});
