import { expect, test } from '@playwright/test';

test('the category chips and search narrow the products', async ({ page }) => {
  await page.goto('/products');
  await expect(page).toHaveTitle('Products | Reclaim Your Health');

  const products = page.getByRole('heading', { level: 3 });
  await expect(products).toHaveCount(14);

  await page.getByRole('button', { name: 'Gut health 3' }).click();
  await expect(products).toHaveCount(3);

  const search = page.getByRole('searchbox', { name: 'Search for product' });
  await search.fill('omega');
  await expect(page.getByText('No products match “omega”.')).toBeVisible();

  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toHaveValue('');
  await expect(products).toHaveCount(14);
  // Every product opens its page on Unicity's US store with Dr. Dieter's referral code, in a
  // new tab.
  const shop = page.getByRole('link', { name: 'Get Cleanse on Unicity (opens in a new tab)' });
  await expect(shop).toHaveAttribute(
    'href',
    'https://shop.unicity.com/usa/en/product/cleanse?referralCode=260122501',
  );
  await expect(shop).toHaveAttribute('target', '_blank');
});
