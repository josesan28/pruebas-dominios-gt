import { test, expect } from '@playwright/test';

async function abrirInicio(page) {
  await page.goto('https://gt.nic.gt/', { waitUntil: 'domcontentloaded' });

  // El ambiente de pruebas muestra este aviso sobre el contenido inicial.
  const aviso = page.locator('#testPageNoticeModal');
  if (await aviso.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false)) {
    await aviso.getByRole('button', { name: /entendido/i }).click();
  }

  await expect(page.locator('#heroSearchInput')).toBeVisible();
}

async function agregarDominio(page, dominio) {
  const buscador = page.locator('#heroSearchInput');
  await buscador.fill(dominio);
  await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();

  const disponible = page.locator('#availableDomainsContainer > div').filter({ hasText: dominio });
  await expect(disponible).toBeVisible({ timeout: 15_000 });

  const reservar = disponible.locator('button.reserve-btn');
  await expect(reservar).toBeVisible();
  await reservar.click();
  return disponible;
}

async function obtenerCarrito(page) {
  return page.evaluate(() => {
    const llave = Object.keys(localStorage).find((key) => /cart|carrito/i.test(key));
    return llave ? localStorage.getItem(llave) : null;
  });
}

test.describe('RF-3.1 - Carrito de dominios sin iniciar sesión (localStorage)', () => {
  test('TC-01 - Agregar un dominio disponible al carrito', async ({ page }) => {
    const dominio = 'mitestcarrito98765.gt';
    await abrirInicio(page);
    await agregarDominio(page, dominio);

    await expect.poll(() => obtenerCarrito(page)).toContain(dominio);
  });

  test('TC-02 - Verificar persistencia del dominio en localStorage', async ({ page }) => {
    const dominio = 'mitestlocalstorage111.gt';
    await abrirInicio(page);
    await agregarDominio(page, dominio);

    await expect(page.getByRole('button', { name: /iniciar sesión|login|ingresar/i }).first()).toBeVisible();
    await expect.poll(() => obtenerCarrito(page)).toContain(dominio);
  });

  test('TC-03 - El carrito conserva los dominios tras recargar la página', async ({ page }) => {
    const dominio = 'mitestreload222.gt';
    await abrirInicio(page);
    await agregarDominio(page, dominio);
    await expect.poll(() => obtenerCarrito(page)).toContain(dominio);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect.poll(() => obtenerCarrito(page)).toContain(dominio);
  });
});
