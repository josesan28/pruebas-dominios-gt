import { test, expect } from '@playwright/test';

test.use({
  ignoreHTTPSErrors: true,
});

// El ambiente de pruebas muestra un aviso sobre el contenido inicial.
async function cerrarAvisoDePruebas(page) {
  const aviso = page.locator('#testPageNoticeModal');
  if (await aviso.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false)) {
    await aviso.getByRole('button', { name: /entendido/i }).click();
  }
}

// Lleva el flujo desde la página principal hasta la pantalla de Consulta / Pago
// de un dominio ya registrado (no requiere iniciar sesión, ver RF-4.1).
async function abrirConsultaPago(page, dominio) {
  await page.goto('https://gt.nic.gt/', { waitUntil: 'domcontentloaded' });
  await cerrarAvisoDePruebas(page);

  const buscador = page.getByRole('textbox', { name: 'Escriba un Nombre de Dominio' });
  await buscador.click();
  await buscador.fill(dominio);
  await page.getByRole('button', { name: /buscar/i }).click();
  await page.waitForLoadState('networkidle');

  const botonConsultaPago = page.getByRole('button', { name: /consulta.*pago/i }).first();
  await expect(botonConsultaPago).toBeVisible({ timeout: 15_000 });
  await botonConsultaPago.click();
  await page.waitForLoadState('networkidle');
}

// Avanza desde la pantalla de Consulta / Pago hasta el formulario de tarjeta.
async function avanzarAFormularioDePago(page) {
  await page.getByText(/para pagar con tarjeta de cr[eé]dito/i).click();
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.waitForLoadState('networkidle');

  await expect(page.getByRole('textbox', { name: /n[uú]mero de tarjeta/i })).toBeVisible();
}

test.describe('RF-4.2 - Datos de facturación y notificación de la renovación', () => {

  const DOMINIO_REGISTRADO = 'google.gt';

  // TC-01: El resumen de renovación debe identificar el dominio y su vencimiento,
  // que son los datos que después se envían en la factura/notificación.
  test('TC-01 - Mostrar el dominio y la fecha de vencimiento en el resumen de renovación', async ({ page }) => {
    await abrirConsultaPago(page, DOMINIO_REGISTRADO);

    // El dominio consultado debe estar identificado en el resumen
    await expect(page.locator('body')).toContainText(DOMINIO_REGISTRADO);

    // Debe mostrarse la vigencia o fecha de expiración del dominio
    const vigencia = page.getByText(/vence|vencimiento|expira|vigencia/i).first();
    await expect(vigencia).toBeVisible();

    // Y la tarifa que se va a cobrar
    const tarifa = page.getByText(/tarifa anual/i).first();
    await expect(tarifa).toBeVisible();
  });

  // TC-02: El formulario de pago debe solicitar los datos de facturación
  // antes de permitir confirmar la transacción.
  test('TC-02 - Solicitar los datos de facturación antes de confirmar el pago', async ({ page }) => {
    await abrirConsultaPago(page, DOMINIO_REGISTRADO);
    await avanzarAFormularioDePago(page);

    // Datos de facturación: nombre y NIT del contacto de cobro
    const campoNombre = page.getByRole('textbox', { name: /nombre|titular|raz[oó]n social/i }).first();
    await expect(campoNombre).toBeVisible();

    const campoNit = page.getByRole('textbox', { name: /nit|documento|identificaci[oó]n/i }).first();
    await expect(campoNit).toBeVisible();
  });

  // TC-03: El formulario debe pedir un correo al cual enviar la notificación
  // y el comprobante de la renovación.
  test('TC-03 - Solicitar un correo de notificación para el comprobante', async ({ page }) => {
    await abrirConsultaPago(page, DOMINIO_REGISTRADO);
    await avanzarAFormularioDePago(page);

    const campoCorreo = page
      .getByRole('textbox', { name: /correo|e-?mail/i })
      .or(page.locator('input[type="email"]'))
      .first();

    await expect(campoCorreo).toBeVisible();
  });

  // TC-04: El sistema no debe procesar el pago si los datos de facturación
  // y notificación están incompletos o son inválidos.
  test('TC-04 - Rechazar el envío del pago con un correo de notificación inválido', async ({ page }) => {
    await abrirConsultaPago(page, DOMINIO_REGISTRADO);
    await avanzarAFormularioDePago(page);

    // Se ingresa un correo con formato inválido a propósito
    const campoCorreo = page
      .getByRole('textbox', { name: /correo|e-?mail/i })
      .or(page.locator('input[type="email"]'))
      .first();
    await campoCorreo.fill('correo-invalido');

    // Se intenta continuar sin llenar el resto del formulario
    const botonConfirmar = page
      .getByRole('button', { name: /confirmar|pagar|siguiente|finalizar/i })
      .first();
    await botonConfirmar.click();

    // El sistema debe quedarse en el formulario, sin generar comprobante
    await expect(page.getByRole('textbox', { name: /n[uú]mero de tarjeta/i })).toBeVisible();
    await expect(page.getByText(/comprobante|factura generada|pago exitoso/i)).toHaveCount(0);
  });

});