import { test, expect } from '@playwright/test';
import site from '../src/data/site.json' with { type: 'json' };

test.describe('interlinking', () => {
  test('la home tiene exactamente 4 tarjetas de categoría', async ({ page }) => {
    await page.goto('/');
    const tarjetas = page.locator('#categorias a[href^="/categorias/"]');
    await expect(tarjetas).toHaveCount(4);
    await expect(tarjetas.nth(0)).toHaveAttribute('href', '/categorias/nintendo-switch/');
    await expect(tarjetas.nth(1)).toHaveAttribute('href', '/categorias/playstation-5/');
    await expect(tarjetas.nth(2)).toHaveAttribute('href', '/categorias/audio/');
    await expect(tarjetas.nth(3)).toHaveAttribute('href', '/categorias/cables-y-adaptadores/');
  });

  test('el subtítulo de las categorías nombra consolas, celular y notebook', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#categorias > div > p').first()).toHaveText(
      'Accesorios para tus consolas, tu celular y tu notebook, listos para despacho a todo Chile.',
    );
  });

  test('home → categoría → producto', async ({ page }) => {
    await page.goto('/');
    await page.locator('#categorias a[href="/categorias/nintendo-switch/"]').click();
    await expect(page).toHaveURL(/\/categorias\/nintendo-switch\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Nintendo Switch');

    await page.locator('a[href="/productos/lamina-vidrio-nintendo-switch/"]').first().click();
    await expect(page).toHaveURL(/\/productos\/lamina-vidrio-nintendo-switch\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Lámina');
  });

  test('producto → categoría por la miga de pan', async ({ page }) => {
    await page.goto('/productos/audifonos-usb-c-manos-libres/');
    await page
      .getByRole('navigation', { name: 'Ruta de navegación' })
      .getByRole('link', { name: 'Audio' })
      .click();
    await expect(page).toHaveURL(/\/categorias\/audio\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Audio');
  });

  test('la categoría lista sus productos y enlaza a las otras categorías', async ({ page }) => {
    await page.goto('/categorias/audio/');
    const productos = page.locator('a[href^="/productos/"]');
    expect(await productos.count()).toBeGreaterThanOrEqual(1);
    await expect(page.locator('a[href="/categorias/nintendo-switch/"]').first()).toBeVisible();
    await expect(page.locator('a[href="/categorias/playstation-5/"]').first()).toBeVisible();
  });

  test('el footer enlaza catálogo, categorías y términos', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer.locator('a[href="/productos/"]')).toBeVisible();
    await expect(footer.locator('a[href="/categorias/nintendo-switch/"]')).toBeVisible();
    await expect(footer.locator('a[href="/terminos-y-condiciones/"]')).toBeVisible();
    await expect(footer.locator('a[href="/preguntas-frecuentes/"]')).toBeVisible();
    await expect(footer.locator('a[href="/promociones/"]')).toBeVisible();
  });

  test('el footer enlaza el Instagram oficial', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    const instagram = footer.getByRole('link', { name: 'Instagram', exact: true });
    await expect(instagram).toBeVisible();
    await expect(instagram).toHaveAttribute('href', site.redes.instagram);
  });

  test('la página de contacto muestra el botón de Instagram', async ({ page }) => {
    await page.goto('/contacto/');
    const instagram = page.getByRole('link', { name: 'Síguenos en Instagram' });
    await expect(instagram).toBeVisible();
    await expect(instagram).toHaveAttribute('href', site.redes.instagram);
  });
});
