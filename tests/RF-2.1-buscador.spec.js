import { test, expect } from '@playwright/test';

test.describe('RF-2.1 - Buscador de disponibilidad de dominios', () => {

  // TC-01: Verificar la disponibilidad de un dominio no registrado
  test('TC-01 - Mostrar un dominio disponible y la opción para reservarlo', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    // Buscador de dominios
    const buscador = page.locator('#heroSearchInput');
    await expect(buscador).toBeVisible();
    await buscador.fill('mitestseguro12345.gt');
    await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    // El dominio debe aparecer entre los disponibles
    const seccionDisponibles = page.getByText(/disponibles para registro/i).first();
    await expect(seccionDisponibles).toBeVisible();

    const dominioDisponible = page.locator('#availableDomainsContainer > div')
      .filter({ hasText: 'mitestseguro12345.gt' });
    await expect(dominioDisponible).toBeVisible();

    // Debe ofrecer la opción para iniciar el proceso de compra
    const botonReservar = dominioDisponible.locator('button.reserve-btn');
    await expect(botonReservar).toBeVisible();
    await expect(botonReservar).toBeEnabled();
    await expect(botonReservar).toContainText(/reservar/i);
  });

  // TC-02: Verificar la consulta de un dominio registrado
  test('TC-02 - Mostrar que un dominio ya está registrado', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    // Buscar un dominio que se sabe que está registrado
    const buscador = page.locator('#heroSearchInput');
    await expect(buscador).toBeVisible();
    await buscador.fill('google.gt');
    await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    // El dominio debe aparecer entre los dominios registrados
    const seccionRegistrados = page.locator('#registeredSection');
    await expect(seccionRegistrados).toBeVisible();

    const dominioRegistrado = page.locator('#registeredDomainsContainer > div')
      .filter({ hasText: 'google.gt' });
    await expect(dominioRegistrado).toBeVisible();
    await expect(dominioRegistrado).toContainText(/no disponible/i);

    // Un dominio registrado no debe ofrecer la opción de reservarlo
    const botonReservar = dominioRegistrado.locator('button.reserve-btn');
    await expect(botonReservar).toHaveCount(0);
  });

  // TC-03: Verificar el manejo de un término de búsqueda inválido
  test('TC-03 - Manejar una entrada inválida de forma controlada', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    // Ingresar un carácter no permitido en el buscador
    const buscador = page.locator('#heroSearchInput');
    await expect(buscador).toBeVisible();
    await buscador.fill('dominio?');

    // El buscador debe eliminar el carácter no permitido
    await expect(buscador).toHaveValue('dominio');
    await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    // La consulta debe procesarse sin errores técnicos ni pantallas en blanco
    await expect(page).toHaveURL(/\/results\/?\?q=dominio/);

    const dominioDisponible = page.locator('#availableDomainsContainer > div')
      .filter({ hasText: 'dominio.gt' });
    await expect(dominioDisponible).toBeVisible();
  });

});