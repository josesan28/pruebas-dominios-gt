import { test, expect } from '@playwright/test';

test('TC-01 - Verificar título principal visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});