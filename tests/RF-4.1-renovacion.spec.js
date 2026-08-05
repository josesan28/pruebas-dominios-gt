import { test, expect } from '@playwright/test';

test.use({
  ignoreHTTPSErrors: true,
});


test.describe('RF-4.1 - Búsqueda y renovación de dominio sin necesidad de iniciar sesión', () => {

  // TC-01: Buscar un dominio registrado y verificar que aparece la opción de consulta/pago sin sesión
  test('TC-01 - Encontrar un dominio registrado y ofrecer la opción de renovarlo sin sesión', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    // Confirmar que no hay sesión iniciada
    const botonLogin = page.getByRole('link', { name: 'Inicio' }).first();
    await expect(botonLogin).toBeVisible();

    // Buscar un dominio registrado
    const buscador = page.getByRole('textbox', { name: 'Escriba un Nombre de Dominio' });
    await buscador.click();
    await buscador.fill('google.gt');
    await page.getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    // Debe ofrecer la opción de Consulta / Pago sin pedir login
    const botonConsultaPago = page.getByRole('button', { name: /consulta.*pago/i }).first();
    await expect(botonConsultaPago).toBeVisible();
    await expect(botonConsultaPago).toBeEnabled();

    expect(page.url()).not.toMatch(/login|accounts\.google/i);
  });

  // TC-02: Buscar un dominio que no está registrado y verificar que no se ofrece renovación
  test('TC-02 - Manejar la búsqueda de un dominio no registrado en el flujo de renovación', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    const buscador = page.getByRole('textbox', { name: 'Escriba un Nombre de Dominio' });
    await buscador.click();
    await buscador.fill('dominioinexistente987654');
    await page.getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    // No debe ofrecerse la opción de Consulta / Pago para un dominio no registrado
    const botonConsultaPago = page.getByRole('button', { name: /consulta.*pago/i });
    await expect(botonConsultaPago).toHaveCount(0);

    // El sistema debe indicar que el dominio está disponible para registro (no para renovar),
    const mensaje = page.getByRole('heading', { name: 'Disponibles' });
    await expect(mensaje).toBeVisible();
  });

  // TC-03: Verificar que se puede avanzar hasta la selección del método de pago sin iniciar sesión
  test('TC-03 - Avanzar en el flujo de renovación hasta el método de pago sin ser forzado a iniciar sesión', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    const buscador = page.getByRole('textbox', { name: 'Escriba un Nombre de Dominio' });
    await buscador.click();
    await buscador.fill('google.gt');
    await page.getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: /consulta.*pago/i }).first().click();
    await page.waitForLoadState('networkidle');

    // No debe redirigir a un login
    expect(page.url()).not.toMatch(/login|accounts\.google/i);

    // Debe permitir seleccionar el método de pago (tarjeta de crédito)
    const opcionTarjeta = page.getByText(/para pagar con tarjeta de cr[eé]dito/i);
    await expect(opcionTarjeta).toBeVisible();
  });

});
