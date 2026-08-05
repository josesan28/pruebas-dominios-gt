import { test, expect } from '@playwright/test';

async function buscarDominio(page, dominio) {
  await page.goto('https://gt.nic.gt/', { waitUntil: 'domcontentloaded' });

  const buscador = page.locator('#heroSearchInput');
  await expect(buscador).toBeVisible();
  await buscador.fill(dominio);
  await page.locator('#heroSearchForm').getByRole('button', { name: /buscar/i }).click();
  await page.waitForLoadState('networkidle');
}

function accionDeRenovacion(contenedor) {
  return contenedor
    .getByRole('button', { name: /renovar|consulta.*pago/i })
    .or(contenedor.getByRole('link', { name: /renovar|consulta.*pago/i }))
    .first();
}

test.describe('RF-4.1 - Búsqueda y renovación de dominio sin necesidad de iniciar sesión', () => {

  // TC-01: Buscar un dominio registrado y verificar que permita renovarlo sin iniciar sesión
  test('TC-01 - Ofrecer la renovación de un dominio registrado sin iniciar sesión', async ({ page }) => {
    await buscarDominio(page, 'google.gt');

    // El dominio debe ser reconocido como registrado
    const dominioRegistrado = page.locator('#registeredDomainsContainer > div')
      .filter({ hasText: 'google.gt' });
    await expect(dominioRegistrado).toBeVisible();
    await expect(dominioRegistrado).toContainText(/no disponible/i);
    expect(page.url()).not.toMatch(/login|accounts\.google/i);

    // Defecto conocido: gt.nic.gt solo muestra "Ver detalles" y no ofrece renovación
    test.fail(true, 'RF-4.1 no está implementado: no existe una acción para renovar el dominio.');
    await expect(
      accionDeRenovacion(dominioRegistrado),
      'Un dominio registrado debe ofrecer una acción de renovación sin exigir inicio de sesión'
    ).toBeVisible();
  });

  // TC-02: Buscar un dominio no registrado y verificar que no permita renovarlo
  test('TC-02 - No ofrecer renovación para un dominio disponible', async ({ page }) => {
    const dominio = 'dominioinexistente987654.gt';
    await buscarDominio(page, dominio);

    // Debe aparecer como disponible para registro
    const dominioDisponible = page.locator('#availableDomainsContainer > div')
      .filter({ hasText: dominio });
    await expect(dominioDisponible).toBeVisible();
    await expect(dominioDisponible.locator('button.reserve-btn')).toBeVisible();

    // Un dominio disponible no debe ofrecer una acción de renovación
    await expect(accionDeRenovacion(dominioDisponible)).toHaveCount(0);
  });

  // TC-03: Avanzar desde un dominio registrado hasta el método de pago sin iniciar sesión
  test('TC-03 - Acceder al método de pago de renovación sin iniciar sesión', async ({ page }) => {
    await buscarDominio(page, 'google.gt');

    const dominioRegistrado = page.locator('#registeredDomainsContainer > div')
      .filter({ hasText: 'google.gt' });
    await expect(dominioRegistrado).toBeVisible();

    // Defecto conocido: el flujo de renovación no está expuesto en gt.nic.gt
    test.fail(true, 'RF-4.1 no está implementado: no se puede iniciar el flujo de renovación.');
    const botonRenovar = accionDeRenovacion(dominioRegistrado);
    await expect(botonRenovar).toBeVisible();
    await botonRenovar.click();
    await page.waitForLoadState('networkidle');

    // No debe redirigir a un inicio de sesión y debe mostrar un método de pago
    expect(page.url()).not.toMatch(/login|accounts\.google/i);
    await expect(page.getByText(/tarjeta de cr[eé]dito|m[eé]todo de pago/i).first()).toBeVisible();
  });

});
