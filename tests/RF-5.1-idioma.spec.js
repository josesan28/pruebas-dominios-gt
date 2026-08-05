import { test, expect } from '@playwright/test';

async function cerrarAvisoDePruebas(page) {
  const aviso = page.locator('#testPageNoticeModal');
  if (await aviso.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false)) {
    await aviso.getByRole('button', { name: /entendido/i }).click();
  }
}

async function abrirInicioEnEspanol(page) {
  await page.goto('https://gt.nic.gt/', { waitUntil: 'domcontentloaded' });
  await cerrarAvisoDePruebas(page);
  await expect(page.getByRole('link', { name: /^Inicio$/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Buscar$/i })).toBeVisible();
}

test.describe('RF-5.1 - Alternar el idioma de la interfaz', () => {
  test('TC-01 - Mostrar la interfaz inicialmente en español', async ({ page }) => {
    await abrirInicioEnEspanol(page);

    await expect(page).not.toHaveURL(/\/en\//);
    await expect(page.getByRole('link', { name: /^EN$/ }).first()).toBeVisible();
  });

  test('TC-02 - Cambiar la interfaz de español a inglés', async ({ page }) => {
    await abrirInicioEnEspanol(page);

    const enlaceIngles = page.getByRole('link', { name: /^EN$/ }).first();
    await expect(enlaceIngles).toBeVisible();
    await enlaceIngles.click();
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/\/en\//);
    await expect(page.getByRole('button', { name: /^Search$/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Home$/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /^ES$/ }).first()).toBeVisible();
  });

  test('TC-03 - Regresar la interfaz de inglés a español', async ({ page }) => {
    await abrirInicioEnEspanol(page);
    await page.getByRole('link', { name: /^EN$/ }).first().click();
    await page.waitForLoadState('domcontentloaded');

    const enlaceEspanol = page.getByRole('link', { name: /^ES$/ }).first();
    await expect(enlaceEspanol).toBeVisible();
    await enlaceEspanol.click();
    await page.waitForLoadState('domcontentloaded');

    await expect(page).not.toHaveURL(/\/en\//);
    await expect(page.getByRole('button', { name: /^Buscar$/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Inicio$/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /^EN$/ }).first()).toBeVisible();
  });
});
