import { expect, test } from '@playwright/test';

test('the category chips and search narrow the products', async ({ page }) => {
  await page.goto('/products');
  await expect(page).toHaveTitle('Products | Reclaim Your Health');

  const products = page.getByRole('heading', { level: 3 });
  await expect(products).toHaveCount(16);

  await page.getByRole('button', { name: 'Gut health 4' }).click();
  await expect(products).toHaveCount(4);

  const search = page.getByRole('searchbox', { name: 'Search for product' });
  await search.fill('omega');
  await expect(page.getByText('No products match “omega”.')).toBeVisible();

  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toHaveValue('');
  await expect(products).toHaveCount(16);
  await expect(
    page.getByRole('button', { name: 'Get Cleanse on Unicity (coming soon)' }),
  ).toHaveAttribute('aria-disabled', 'true');
});
