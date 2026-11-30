import { test, expect } from '@playwright/test';
import { uniqueName } from './utils';

test('running a Prompt Library template generates content linked to that template', async ({ page }) => {
  const productName = uniqueName('Velvet Night Cream');

  await page.goto('/prompt-library');
  const firstCard = page.getByTestId('prompt-card').first();
  await expect(firstCard).toBeVisible();
  await firstCard.getByTestId('btn-run-prompt').click();

  await expect(page).toHaveURL(/\/product-brief\?templateId=/);
  const banner = page.getByTestId('selected-prompt-template');
  await expect(banner).toBeVisible();
  const templateTitle = (await page.getByTestId('selected-prompt-template-title').textContent())?.trim();
  expect(templateTitle).toBeTruthy();

  await page.getByTestId('input-product-name').fill(productName);
  await page.getByTestId('input-product-category').fill('Night Cream');
  await page.getByTestId('input-target-audience').fill('Women 30-50 with dry skin');
  await page.getByTestId('btn-generate-content').click();

  await expect(page).toHaveURL(/\/generated-content\/[^/?]+$/, { timeout: 15000 });
  await expect(page.getByRole('heading', { name: productName })).toBeVisible();
  await expect(page.getByTestId('content-prompt-template')).toContainText(templateTitle!);
  // CI runs without OPENAI_API_KEY, so provenance must honestly say "Mock".
  await expect(page.getByTestId('content-ai-provider')).toContainText('Mock AI');
});
