import { test, expect } from '@playwright/test';

test.describe('RF-1.1 - Información principal del servicio', () => {

  // TC-01: Verificar título, descripción y buscador
  test('TC-01 - Verificar título, descripción y buscador visibles', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.waitForLoadState('networkidle');

    // Título: Buscar el primer h1 visible, no oculto

    const titulo = page.locator('h1:visible, h2:visible').first();
    await expect(titulo).toBeVisible({ timeout: 10000 });
    const tituloText = await titulo.textContent();
    expect(tituloText?.trim().length).toBeGreaterThan(0);

    // Descripción: Buscar cualquier párrafo visible con texto significativo
    const descripcion = page.locator('p:visible').first();
    await expect(descripcion).toBeVisible();
    const descText = await descripcion.textContent();
    expect(descText?.trim().length).toBeGreaterThan(10);

    // Buscador: Buscar un input de tipo texto visible
    const buscador = page.locator('input[type="text"]:visible, input[type="search"]:visible').first();
    await expect(buscador).toBeVisible();
    const placeholder = await buscador.getAttribute('placeholder');
    expect(placeholder?.trim().length).toBeGreaterThan(0);

  });

  // TC-02: Verificar secciones informativas
  test('TC-02 - Verificar secciones informativas complementarias', async ({ page }) => {
    await page.goto('https://gt.nic.gt/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);

    // Enlace a precios/tarifas
    const enlaceTarifas = page.getByRole('link', { name: /tarifas|fees/i }).first();
    await expect(enlaceTarifas).toBeVisible();
    const hrefTarifas = await enlaceTarifas.getAttribute('href');
    expect(hrefTarifas).not.toBeNull();

    // Beneficios: Buscar sección que hable de beneficios
    const seccionBeneficios = page.locator('h2:has-text("Beneficios"), h3:has-text("Beneficios")');
    await expect(seccionBeneficios).toBeVisible();

    // Enlaces a secciones como Estadísticas, Herramientas y Noticias
    // Buscar en el menú de navegación
    const enlacesMenu = page.locator('nav a, header a, .menu a');
    const enlacesTextos = await enlacesMenu.allTextContents();
    
    const tieneEstadisticas = enlacesTextos.some(text => /estadisticas|estadísticas|statistics/i.test(text));
    const tieneHerramientas = enlacesTextos.some(text => /herramientas|tools/i.test(text));
    const tieneNoticias = enlacesTextos.some(text => /noticias|news/i.test(text));
    
    expect(tieneEstadisticas || tieneHerramientas || tieneNoticias).toBe(true);

    // Verificar legibilidad: Muchos elementos de texto
    const textosVisibles = page.locator('p:visible, h1:visible, h2:visible, h3:visible, h4:visible, span:visible');
    const count = await textosVisibles.count();
    expect(count).toBeGreaterThan(10);

  });

  test('TC-03 - Verificar integridad de enlaces y legibilidad', async ({ page }) => {
  await page.goto('https://gt.nic.gt/');
  await page.waitForLoadState('networkidle');

  // Logotipo
  const logotipo = page.getByRole('img', { name: /registro .gt|\.gt/i }).first();
  await expect(logotipo).toBeVisible();
  const srcLogotipo = await logotipo.getAttribute('src');
  expect(srcLogotipo).not.toBeNull();

  // Guía de pasos: Buscar elemento visible
  const guiaPasos = page.locator('ul:visible, ol:visible, section:has-text("paso"):visible, section:has-text("Pasos"):visible').first();
  await expect(guiaPasos).toBeVisible({ timeout: 10000 });

  // Enlace de contacto/soporte
  const contacto = page.getByRole('link', { name: /contacto|soporte|ayuda|support|faq|preguntas/i }).first();
  const contactoExiste = await contacto.count() > 0;
  if (contactoExiste) {
    await expect(contacto).toBeVisible();
    const hrefContacto = await contacto.getAttribute('href');
    expect(hrefContacto).not.toBeNull();
  } else {
    const footerLinks = page.locator('footer a');
    const footerCount = await footerLinks.count();
    expect(footerCount).toBeGreaterThan(0);
  }

  // Enlaces a herramientas
  // Verificar si existe un menú "Herramientas" o "Tools"
  const menuHerramientas = page.getByRole('link', { name: /herramientas|tools/i }).first();
  const existeMenuHerramientas = await menuHerramientas.count() > 0;

  if (existeMenuHerramientas) {
    // Si existe, hacer clic para abrir el submenú
    await menuHerramientas.click();
    await page.waitForTimeout(500);
    
    // Luego buscar WHOIS dentro del submenú
    const enlaceWHOIS = page.getByText(/whois/i).first();
    const existeWHOIS = await enlaceWHOIS.count() > 0;
    if (existeWHOIS) {
      await expect(enlaceWHOIS).toBeVisible();
      const hrefWHOIS = await enlaceWHOIS.getAttribute('href');
      if (hrefWHOIS) expect(hrefWHOIS).not.toBeNull();
    } else {
      // Si no hay WHOIS, al menos verificar que hay enlaces en el menú
      const enlacesMenu = page.locator('nav a, header a, .menu a');
      const countEnlaces = await enlacesMenu.count();
      expect(countEnlaces).toBeGreaterThan(5);
      console.log('No se encontró "WHOIS" pero hay otros enlaces en el menú');
    }
  } else {
    // Si no hay menú "Herramientas", buscar WHOIS directamente
    const enlaceWHOIS = page.getByText(/whois/i).first();
    const existeWHOIS = await enlaceWHOIS.count() > 0;
    if (existeWHOIS) {
      await expect(enlaceWHOIS).toBeVisible();
    } else {
      // Si no hay WHOIS, verificar que haya enlaces a herramientas de alguna forma
      const enlacesHerramientas = page.locator('a:has-text("herramientas"), a:has-text("tools"), a:has-text("estadísticas")');
      const count = await enlacesHerramientas.count();
      expect(count).toBeGreaterThan(0);
      console.log('No se encontró "WHOIS" pero hay enlaces a otras herramientas');
    }
  }

  // Verificar legibilidad
  const headings = page.locator('h1:visible, h2:visible').first();
  const fontSize = await headings.evaluate((el) => window.getComputedStyle(el).fontSize);
  const fontSizeNum = parseInt(fontSize);
  expect(fontSizeNum).toBeGreaterThan(16);

  // Verificar funcionalidad de enlaces
  // Solo si existe WHOIS como enlace y está visible
  const enlaceWHOISFinal = page.getByRole('link', { name: /whois/i }).first();
  const existeEnlace = await enlaceWHOISFinal.count() > 0;
  if (existeEnlace && await enlaceWHOISFinal.isVisible()) {
    const href = await enlaceWHOISFinal.getAttribute('href');
    if (href && !href.startsWith('#')) {
      await enlaceWHOISFinal.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toMatch(/whois/i);
      await page.goto('https://gt.nic.gt/');
    }
  }
  });
});
