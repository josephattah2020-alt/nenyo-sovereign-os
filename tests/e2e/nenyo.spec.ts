import { test, expect } from '@playwright/test';

const MARKET_IDS = [
  'products',
  'agri',
  'equipment',
  'services',
  'logistics',
  'realestate',
  'careers',
  'tourism',
  'opportunities',
  'learning',
  'rent',
  'events',
];

test('Danyi territorial portal renders without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/site/tg/danyi');
  await expect(page.locator('body')).toContainText(/Danyi/i);
  expect(errors).toEqual([]);
});

for (const id of MARKET_IDS) {
  test(`Marketplace /markets/${id} mounts its dedicated V23 workspace`, async ({ page }) => {
    await page.goto(`/markets/${id}`);
    await expect(page.locator('.v22-pilot-box')).toBeVisible();
    await expect(page.locator('.v22-spec-card').first()).toBeVisible();
  });
}

test('Submitting a B2B request inside NENYO Products displays explicit persistence feedback', async ({ page }) => {
  await page.goto('/markets/products');
  await page.locator('.v22-pilot-form input[required]').fill('Coopérative Pilote Danyi');
  await page.locator('.v22-submit-btn').click();
  await expect(page.locator('.v22-status-note')).toBeVisible();
});
