import { test, expect } from '@playwright/test';

test.describe('RF-2.3 - Consulta de dominios IDN', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://gt.nic.gt/', { waitUntil: 'domcontentloaded' });

    const aviso = page.locator('#testPageNoticeModal');
    if (await aviso.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false)) {
      await aviso.getByRole('button', { name: /entendido/i }).click();
    }
  });

  test('TC-01 - Permitir consultar un dominio con caracteres IDN', async ({ page }) => {
    const dominio = 'niño.gt';
    const buscador = page.locator('#heroSearchInput');
    await expect(buscador).toBeVisible();
    await buscador.fill(dominio);
    await expect(buscador).toHaveValue(dominio);

    await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();
    await expect(page.locator('#availableDomainsContainer')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('body')).toContainText(/niño\.gt|xn--nio-.*\.gt/i);
  });

  test('TC-02 - Mantener visibles los resultados de una consulta IDN', async ({ page }) => {
    const dominio = 'corazón.gt';
    await page.locator('#heroSearchInput').fill(dominio);
    await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();

    const resultados = page.locator('#availableDomainsContainer');
    await expect(resultados).toBeVisible({ timeout: 15_000 });
    await expect(resultados).toContainText(/corazón\.gt|xn--corazn-.*\.gt/i);
  });
});
