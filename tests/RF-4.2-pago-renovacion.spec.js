import { test, expect } from '@playwright/test';

async function buscarDominioRegistrado(page) {
  await page.goto('https://gt.nic.gt/', { waitUntil: 'domcontentloaded' });

  const buscador = page.locator('#heroSearchInput');
  await expect(buscador).toBeVisible();
  await buscador.fill('google.gt');
  await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();
  await page.waitForLoadState('networkidle');

  const dominioRegistrado = page.locator('#registeredDomainsContainer > div')
    .filter({ hasText: 'google.gt' });
  await expect(dominioRegistrado).toBeVisible();
  return dominioRegistrado;
}

function accionDePago(contenedor) {
  return contenedor
    .getByRole('button', { name: /renovar|consulta.*pago|pagar/i })
    .or(contenedor.getByRole('link', { name: /renovar|consulta.*pago|pagar/i }))
    .first();
}

test.describe('RF-4.2 - Procesamiento del pago de renovación', () => {

  // TC-01: Verificar que se muestre el resumen con el monto de renovación
  test('TC-01 - Mostrar el resumen de pago con el monto de renovación', async ({ page }) => {
    const dominioRegistrado = await buscarDominioRegistrado(page);

    // Defecto conocido: gt.nic.gt no permite iniciar el pago de una renovación
    test.fail(true, 'RF-4.2 no está implementado: no existe acceso al pago de renovación.');
    const botonPago = accionDePago(dominioRegistrado);
    await expect(botonPago).toBeVisible();
    await botonPago.click();
    await page.waitForLoadState('networkidle');

    await expect(page.getByText(/tarifa anual|total.*pagar|monto/i).first()).toBeVisible();
  });

  // TC-02: Verificar que el pago solicite los datos de tarjeta
  test('TC-02 - Solicitar los datos de tarjeta antes de confirmar el pago', async ({ page }) => {
    const dominioRegistrado = await buscarDominioRegistrado(page);

    // Defecto conocido: el formulario de pago no está expuesto en gt.nic.gt
    test.fail(true, 'RF-4.2 no está implementado: no existe un formulario de pago de renovación.');
    const botonPago = accionDePago(dominioRegistrado);
    await expect(botonPago).toBeVisible();
    await botonPago.click();
    await page.waitForLoadState('networkidle');

    const campoNumeroTarjeta = page.getByRole('textbox', { name: /n[uú]mero de tarjeta/i });
    await expect(campoNumeroTarjeta).toBeVisible();
  });

  // TC-03: Procesar el pago y verificar el envío de facturación y notificaciones
  test('TC-03 - Confirmar el pago y el envío de notificaciones a los contactos', async () => {
    test.skip(
      true,
      'Prueba manual: requiere un pago real y acceso a los correos administrativo, técnico y de cobro.'
    );
  });

});
