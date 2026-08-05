import { test, expect } from '@playwright/test';

test.use({
  ignoreHTTPSErrors: true,
});

test.describe('RF-4.2 - Procesamiento del pago de renovación', () => {

  // TC-01: Verificar que se muestra un resumen de consulta/pago con el monto de renovación
  test('TC-01 - Mostrar el resumen de pago con el monto de renovación', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    const buscador = page.getByRole('textbox', { name: 'Escriba un Nombre de Dominio' });
    await buscador.click();
    await buscador.fill('google.gt');
    await page.getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: /consulta.*pago/i }).first().click();
    await page.waitForLoadState('networkidle');

    // Debe mostrarse un monto/total visible en el resumen
    const totalPago = page.getByText(/Tarifa Anual/i).first();
    await expect(totalPago).toBeVisible();
    const totalTexto = await totalPago.textContent();
    expect(totalTexto?.trim().length).toBeGreaterThan(0);
  });

  // TC-02: Verificar que, al elegir pagar con tarjeta, el sistema pide los datos de la tarjeta
  // (llega hasta que el campo aparece, sin llenarlo ni enviarlo)
  test('TC-02 - Solicitar los datos de tarjeta antes de permitir confirmar el pago', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    const buscador = page.getByRole('textbox', { name: 'Escriba un Nombre de Dominio' });
    await buscador.click();
    await buscador.fill('google.gt');
    await page.getByRole('button', { name: /buscar/i }).click();
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: /consulta.*pago/i }).first().click();
    await page.waitForLoadState('networkidle');

    // Seleccionar método de pago con tarjeta de crédito
    await page.getByText(/para pagar con tarjeta de cr[eé]dito/i).click();
    await page.getByRole('button', { name: /siguiente/i }).click();
    await page.waitForLoadState('networkidle');

    // El formulario debe pedir el número de tarjeta antes de poder confirmar
    const campoNumeroTarjeta = page.getByRole('textbox', { name: /n[uú]mero de tarjeta/i });
    await expect(campoNumeroTarjeta).toBeVisible();
  });

});
